import { useEffect, useRef, useState } from "react";
import {
  analyzeText,
  buildSessionWsUrl,
  createSession,
  fetchScenarios,
  stopSession,
} from "../api/client";
import type { UiCopy } from "../i18n";
import type {
  AnalysisResult,
  AnalysisSignal,
  LanguageCode,
  ScenarioItem,
  SessionLifecycleState,
  SessionStopResponse,
  TranscriptSegment,
  WsServerFrame,
} from "../types";
import {
  type BrowserSpeechRecognition,
  blobToBase64,
  encodeWav16k,
  getSpeechRecognitionCtor,
  speakText,
  stopSpeaking,
} from "../utils/speech";
import { MicIcon, StopIcon } from "./Icons";
import { RiskCard } from "./RiskCard";

interface SessionViewProps {
  mode: "live" | "sample";
  language: LanguageCode;
  voiceEnabled: boolean;
  sttConfigured: boolean;
  copy: UiCopy;
  activeSessionId: string | null;
  onSessionChange: (sessionId: string | null) => void;
  onSignalsUpdate: (signals: AnalysisSignal[]) => void;
  onSwitchMode: (mode: "live" | "sample") => void;
}

const MAX_AUDIO_CHUNK_BYTES = 256 * 1024;

export function SessionView({
  mode,
  language,
  voiceEnabled,
  sttConfigured,
  copy,
  activeSessionId,
  onSessionChange,
  onSignalsUpdate,
  onSwitchMode,
}: SessionViewProps) {
  const [lifecycle, setLifecycle] = useState<SessionLifecycleState>("not_listening");
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [latestResult, setLatestResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [silenceDetected, setSilenceDetected] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [manualText, setManualText] = useState("");
  const [stopSummary, setStopSummary] = useState<SessionStopResponse | null>(null);
  const [scenarios, setScenarios] = useState<ScenarioItem[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("");
  const [sampleTurnIndex, setSampleTurnIndex] = useState(0);
  const [sampleBusy, setSampleBusy] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const wavTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const meterTimerRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<number | null>(null);
  const sessionIdRef = useRef<string | null>(activeSessionId);
  const voiceEnabledRef = useRef(voiceEnabled);
  const seqRef = useRef(0);
  const pausedRef = useRef(false);

  useEffect(() => {
    sessionIdRef.current = activeSessionId;
  }, [activeSessionId]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    if (mode !== "sample") return;
    fetchScenarios()
      .then((list) => {
        setScenarios(list);
        const match = list.find((item) => item.language === language) ?? list[0];
        if (match) {
          setSelectedScenarioId(match.id);
        }
      })
      .catch(() => setErrorMessage("Could not load sample scenarios from backend."));
  }, [mode, language]);

  const releaseMediaResources = () => {
    if (meterTimerRef.current !== null) {
      window.clearInterval(meterTimerRef.current);
      meterTimerRef.current = null;
    }
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (wavTimerRef.current !== null) {
      window.clearInterval(wavTimerRef.current);
      wavTimerRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (recognitionRef.current) {
      recognitionRef.current.onend = null;
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped state
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const finalizeStop = async () => {
    pausedRef.current = false;
    releaseMediaResources();
    stopSpeaking();

    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "stop" }));
      ws.close();
    }
    wsRef.current = null;

    const currentId = sessionIdRef.current;
    if (currentId) {
      try {
        const summary = await stopSession(currentId);
        setStopSummary(summary);
      } catch {
        // Backend may have already stopped via WS
      }
    }
    setLifecycle("stopped");
  };

  useEffect(() => {
    const handleUnload = () => {
      if (sessionIdRef.current) {
        fetch(`/api/v1/sessions/${encodeURIComponent(sessionIdRef.current)}`, {
          method: "DELETE",
          keepalive: true,
        }).catch(() => {});
      }
      releaseMediaResources();
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      releaseMediaResources();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, []);

  const handleAnalysisResult = (result: AnalysisResult) => {
    setErrorMessage(null);
    setLatestResult(result);
    if (result.signals.length > 0) {
      onSignalsUpdate(result.signals);
    }
    if (result.risk_level === "high" || result.risk_level === "medium" || result.needs_confirmation) {
      speakText(result.recommended_action, language, voiceEnabledRef.current);
    }
  };

  const resetSilenceTimer = () => {
    setSilenceDetected(false);
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = window.setTimeout(() => {
      if (!pausedRef.current) {
        setSilenceDetected(true);
      }
    }, 8000);
  };

  const startLiveAudioPipeline = (stream: MediaStream, ws: WebSocket) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    meterTimerRef.current = window.setInterval(() => {
      if (pausedRef.current) {
        setMicLevel(0);
        return;
      }
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (let i = 0; i < data.length; i += 1) {
        const deviation = Math.abs(data[i] - 128) / 128;
        if (deviation > peak) peak = deviation;
      }
      setMicLevel(Math.min(100, Math.round(peak * 220)));
      if (peak > 0.04) {
        resetSilenceTimer();
      }
    }, 150);

    if (!sttConfigured) {
      startSpeechRecognition(ws);
      return;
    }

    const processor = ctx.createScriptProcessor(4096, 1, 1);
    const silentGain = ctx.createGain();
    silentGain.gain.value = 0;
    let pcmChunks: Float32Array[] = [];
    let chunkPeak = 0;

    processor.onaudioprocess = (event) => {
      if (pausedRef.current) return;
      const input = event.inputBuffer.getChannelData(0);
      const copy = new Float32Array(input.length);
      copy.set(input);
      for (let i = 0; i < copy.length; i += 1) {
        const abs = Math.abs(copy[i]);
        if (abs > chunkPeak) chunkPeak = abs;
      }
      pcmChunks.push(copy);
    };

    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(ctx.destination);
    processorRef.current = processor;

    wavTimerRef.current = window.setInterval(async () => {
      if (pausedRef.current || ws.readyState !== WebSocket.OPEN || pcmChunks.length === 0) {
        pcmChunks = [];
        chunkPeak = 0;
        return;
      }
      const captured = pcmChunks;
      const peak = chunkPeak;
      pcmChunks = [];
      chunkPeak = 0;

      if (peak < 0.015) return;
      const wavBlob = encodeWav16k(captured, ctx.sampleRate);
      if (wavBlob.size > MAX_AUDIO_CHUNK_BYTES) return;
      const data_b64 = await blobToBase64(wavBlob);
      seqRef.current += 1;
      ws.send(JSON.stringify({ type: "audio_chunk", seq: seqRef.current, mime: "audio/wav", data_b64 }));
    }, 3500);
  };

  const startSpeechRecognition = (ws: WebSocket) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      if (pausedRef.current || ws.readyState !== WebSocket.OPEN) return;
      resetSilenceTimer();
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const alt = res[0];
        if (!alt?.transcript) continue;
        const text = alt.transcript.trim();
        if (!text) continue;
        const conf = typeof alt.confidence === "number" && alt.confidence > 0 ? alt.confidence : 0.85;
        if (res.isFinal) {
          ws.send(JSON.stringify({ type: "text_turn", text, is_final: true, confidence: conf }));
        } else {
          setSegments((prev) => {
            const filtered = prev.filter((item) => item.isFinal);
            return [
              ...filtered,
              { id: "interim", speaker: "live", text, isFinal: false, confidence: conf },
            ];
          });
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setPermissionDenied(true);
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition && !pausedRef.current && ws.readyState === WebSocket.OPEN) {
        try {
          recognition.start();
        } catch {
          // Ignore restart race
        }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleStartLive = async () => {
    setErrorMessage(null);
    setPermissionDenied(false);
    setStopSummary(null);
    setSegments([]);
    setLatestResult(null);
    setLifecycle("requesting_permission");

    if (!navigator.mediaDevices?.getUserMedia) {
      setPermissionDenied(true);
      setLifecycle("not_listening");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setPermissionDenied(true);
      setLifecycle("not_listening");
      return;
    }

    try {
      const created = await createSession(language);
      sessionIdRef.current = created.session_id;
      onSessionChange(created.session_id);
      streamRef.current = stream;

      const ws = new WebSocket(buildSessionWsUrl(language, created.session_id));
      wsRef.current = ws;

      ws.onmessage = (event) => {
        const frame = JSON.parse(event.data) as WsServerFrame;
        if (frame.type === "status") {
          setLifecycle(frame.state);
        } else if (frame.type === "transcript") {
          setSegments((prev) => [
            ...prev.filter((item) => item.id !== "interim"),
            {
              id: frame.segment_id,
              speaker: "live",
              text: frame.text,
              isFinal: frame.is_final,
              confidence: frame.confidence,
            },
          ]);
        } else if (frame.type === "analysis") {
          handleAnalysisResult(frame.result);
        } else if (frame.type === "error") {
          setErrorMessage(frame.message);
          setLatestResult(null);
        }
      };

      ws.onerror = () => {
        setErrorMessage("Live connection failed. Check network or try again.");
        setLatestResult(null);
      };

      ws.onopen = () => {
        pausedRef.current = false;
        setLifecycle("listening");
        resetSilenceTimer();
        startLiveAudioPipeline(stream, ws);
      };
    } catch {
      for (const track of stream.getTracks()) track.stop();
      setErrorMessage("Could not start protection session with backend.");
      setLifecycle("not_listening");
    }
  };

  const handlePauseToggle = () => {
    if (lifecycle === "listening" || lifecycle === "processing") {
      pausedRef.current = true;
      setLifecycle("paused");
      recognitionRef.current?.stop();
    } else if (lifecycle === "paused") {
      pausedRef.current = false;
      setLifecycle("listening");
      resetSilenceTimer();
      if (!sttConfigured && wsRef.current) {
        startSpeechRecognition(wsRef.current);
      }
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = manualText.trim();
    if (!text) return;
    setManualText("");

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "text_turn", text, is_final: true, confidence: 0.95 }));
      return;
    }

    try {
      let sid = sessionIdRef.current;
      if (!sid) {
        const created = await createSession(language);
        sid = created.session_id;
        sessionIdRef.current = sid;
        onSessionChange(sid);
      }
      setSegments((prev) => [
        ...prev,
        { id: `manual-${Date.now()}`, speaker: "live", text, isFinal: true, confidence: 1 },
      ]);
      const result = await analyzeText(text, language, sid);
      handleAnalysisResult(result);
    } catch {
      setErrorMessage("Unable to reach analysis service.");
      setLatestResult(null);
    }
  };

  const selectedScenario = scenarios.find((s) => s.id === selectedScenarioId) ?? scenarios[0];

  const handlePlayNextTurn = async () => {
    if (!selectedScenario || sampleTurnIndex >= selectedScenario.turns.length) return;
    setSampleBusy(true);
    setErrorMessage(null);
    try {
      let sid = sessionIdRef.current;
      if (!sid) {
        const created = await createSession(selectedScenario.language);
        sid = created.session_id;
        sessionIdRef.current = sid;
        onSessionChange(sid);
      }
      const turn = selectedScenario.turns[sampleTurnIndex];
      setSegments((prev) => [
        ...prev,
        {
          id: `sample-${sampleTurnIndex}`,
          speaker: turn.speaker,
          text: turn.text,
          isFinal: true,
          confidence: 1,
        },
      ]);
      const result = await analyzeText(turn.text, selectedScenario.language, sid);
      handleAnalysisResult(result);
      setSampleTurnIndex((idx) => idx + 1);
    } catch {
      setErrorMessage("Sample analysis request failed.");
      setLatestResult(null);
    } finally {
      setSampleBusy(false);
    }
  };

  const handleResetSample = () => {
    setSampleTurnIndex(0);
    setSegments([]);
    setLatestResult(null);
    setErrorMessage(null);
    setStopSummary(null);
    stopSpeaking();
  };

  const handleConfirmation = (confirmed: boolean) => {
    if (!latestResult) return;
    if (confirmed) {
      const escalated: AnalysisResult = {
        ...latestResult,
        risk_level: "high",
        needs_confirmation: false,
      };
      setLatestResult(escalated);
      speakText(escalated.recommended_action, language, voiceEnabled);
    } else {
      setLatestResult({
        ...latestResult,
        risk_level: "low",
        signals: [],
        needs_confirmation: false,
        recommended_action: copy.risk.lowNotice,
      });
    }
  };

  const sessionActive =
    lifecycle === "requesting_permission" ||
    lifecycle === "listening" ||
    lifecycle === "processing" ||
    lifecycle === "paused";

  const hasBrowserSpeech = Boolean(getSpeechRecognitionCtor());

  return (
    <div className="stack-lg">
      {mode === "sample" ? (
        <section className="panel">
          <div className="row-between">
            <div>
              <h2 className="panel-title">{copy.session.sampleTitle}</h2>
              <p className="demo-caption">{copy.session.syntheticBadge}</p>
            </div>
            <button
              type="button"
              className="btn btn-subtle btn-compact"
              onClick={() => {
                handleResetSample();
                onSwitchMode("live");
              }}
            >
              {copy.session.liveTitle}
            </button>
          </div>

          <div className="field-group">
            <label htmlFor="scenario-select">{copy.session.sampleSelectLabel}</label>
            <select
              id="scenario-select"
              value={selectedScenario?.id ?? ""}
              onChange={(e) => {
                setSelectedScenarioId(e.target.value);
                handleResetSample();
              }}
            >
              {scenarios.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.language}] {item.title}
                </option>
              ))}
            </select>
          </div>

          <div className="btn-row">
            <button
              type="button"
              className="btn btn-primary"
              disabled={!selectedScenario || sampleBusy || sampleTurnIndex >= (selectedScenario?.turns.length ?? 0)}
              onClick={handlePlayNextTurn}
            >
              {copy.session.samplePlayNext} ({sampleTurnIndex}/{selectedScenario?.turns.length ?? 0})
            </button>
            <button type="button" className="btn btn-subtle" onClick={handleResetSample}>
              {copy.session.sampleReset}
            </button>
          </div>
        </section>
      ) : (
        <section className="panel">
          <div className="row-between">
            <div>
              <h2 className="panel-title">{copy.session.liveTitle}</h2>
              <div className={`session-status status-${lifecycle}`}>
                <span className="dot" />
                <span>{copy.states[lifecycle]}</span>
              </div>
            </div>

            <div className="btn-row">
              {!sessionActive ? (
                <button type="button" className="btn btn-primary" onClick={handleStartLive}>
                  <MicIcon size={16} />
                  <span>{copy.session.startMic}</span>
                </button>
              ) : (
                <>
                  <button type="button" className="btn btn-subtle" onClick={handlePauseToggle}>
                    {lifecycle === "paused" ? copy.session.resume : copy.session.pause}
                  </button>
                  <button type="button" className="btn btn-danger" onClick={finalizeStop}>
                    <StopIcon size={15} />
                    <span>{copy.session.stop}</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {sessionActive && (
            <div className="mic-meter-wrap" aria-label={copy.session.micLevelLabel}>
              <div className="mic-meter-track">
                <div className="mic-meter-fill" style={{ width: `${micLevel}%` }} />
              </div>
            </div>
          )}

          {permissionDenied && (
            <div className="panel panel-warn">
              <p>{copy.session.permissionDenied}</p>
              <button
                type="button"
                className="btn btn-subtle btn-compact"
                onClick={() => onSwitchMode("sample")}
              >
                {copy.home.trySample}
              </button>
            </div>
          )}

          {silenceDetected && sessionActive && <p className="subtle-note">{copy.session.silenceHint}</p>}

          {!sttConfigured && hasBrowserSpeech && (
            <p className="muted-text">{copy.session.speechFallbackHint}</p>
          )}

          <form onSubmit={handleManualSubmit} className="inline-form">
            <label htmlFor="manual-phrase" className="sr-only">
              {copy.session.manualLabel}
            </label>
            <input
              id="manual-phrase"
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder={copy.session.manualPlaceholder}
            />
            <button type="submit" className="btn btn-subtle">
              {copy.session.manualSubmit}
            </button>
          </form>
        </section>
      )}

      {stopSummary && (
        <section className="panel">
          <h3 className="panel-title">{copy.session.summaryTitle}</h3>
          <p className="muted-text">
            {copy.risk.heading}: <strong>{copy.riskLevels[stopSummary.summary.risk_level]}</strong> ·{" "}
            {copy.session.summarySignals}: <strong>{stopSummary.summary.signal_count}</strong>
          </p>
        </section>
      )}

      <div className="two-col">
        <section className="panel">
          <h3 className="panel-title">{copy.session.transcriptTitle}</h3>
          {segments.length === 0 ? (
            <p className="muted-text">{copy.session.transcriptEmpty}</p>
          ) : (
            <ul className="transcript-stack">
              {segments.map((seg) => (
                <li
                  key={seg.id}
                  className={`transcript-line ${seg.isFinal ? "" : "is-interim"}`}
                >
                  <span className="transcript-role">{seg.speaker.toUpperCase()}</span>
                  <span className="transcript-body">{seg.text}</span>
                  {seg.confidence < 0.65 && (
                    <span className="uncertain-note">{copy.session.uncertainSegment}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <RiskCard
          result={latestResult}
          errorMessage={errorMessage}
          language={language}
          copy={copy}
          onSpeakAction={(text) => speakText(text, language, true)}
          onConfirmSignal={handleConfirmation}
        />
      </div>
    </div>
  );
}

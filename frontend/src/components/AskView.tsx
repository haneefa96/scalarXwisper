import { useState } from "react";
import { askKavach } from "../api/client";
import type { UiCopy } from "../i18n";
import type { AnalysisSignal, AskResponse, LanguageCode } from "../types";
import { getSpeechRecognitionCtor, speakText } from "../utils/speech";
import { MicIcon, VolumeIcon } from "./Icons";

interface AskViewProps {
  language: LanguageCode;
  voiceEnabled: boolean;
  signals: AnalysisSignal[];
  copy: UiCopy;
}

export function AskView({ language, voiceEnabled, signals, copy }: AskViewProps) {
  const [question, setQuestion] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AskResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const submitQuestion = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await askKavach(clean, language, signals);
      setResponse(res);
      speakText(res.spoken_text, res.language, voiceEnabled);
    } catch {
      setError("Could not reach Ask Kavach service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceQuestion = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setError("Voice input is unavailable in this browser. Type or tap a question below.");
      return;
    }
    const recognition = new Ctor();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = false;
    setListening(true);
    setError(null);

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim() ?? "";
      setListening(false);
      if (transcript) {
        setQuestion(transcript);
        submitQuestion(transcript);
      }
    };
    recognition.onerror = () => {
      setListening(false);
      setError("Could not capture voice question. Try again or type below.");
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <div className="stack-lg">
      <section className="card">
        <h2>{copy.ask.title}</h2>
        <p className="muted-text">{copy.ask.subtitle}</p>
        {signals.length > 0 && <p className="context-pill">{copy.ask.contextNote}</p>}

        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(question);
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={copy.ask.placeholder}
            aria-label={copy.ask.placeholder}
          />
          <button type="button" className="btn btn-secondary" onClick={handleVoiceQuestion} disabled={listening}>
            <MicIcon />
            <span>{listening ? copy.ask.micListening : copy.ask.micAsk}</span>
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading || !question.trim()}>
            {copy.ask.submit}
          </button>
        </form>

        <div className="chips-section">
          <div className="eyebrow">{copy.ask.quickTitle}</div>
          <div className="chip-row">
            {copy.ask.quickQuestions.map((item) => (
              <button
                key={item}
                type="button"
                className="chip-btn"
                onClick={() => {
                  setQuestion(item);
                  submitQuestion(item);
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && <section className="card card-error">{error}</section>}

      {response && (
        <section className="card card-low" aria-live="polite">
          <div className="card-header-row spread">
            <h3>{copy.ask.answerTitle}</h3>
            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={() => speakText(response.spoken_text, response.language, true)}
            >
              <VolumeIcon size={16} />
              <span>{copy.session.replayVoice}</span>
            </button>
          </div>
          <p className="answer-text">{response.answer}</p>
        </section>
      )}
    </div>
  );
}

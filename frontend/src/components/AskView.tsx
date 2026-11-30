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
      setError("Voice input is unavailable in this browser. Type or choose a question below.");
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
    <div className="narrow-col stack-lg">
      <section className="panel">
        <h2 className="panel-title">{copy.ask.title}</h2>
        <p className="muted-text">{copy.ask.subtitle}</p>
        {signals.length > 0 && <p className="subtle-note">{copy.ask.contextNote}</p>}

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
          <button
            type="button"
            className="btn btn-subtle"
            onClick={handleVoiceQuestion}
            disabled={listening}
          >
            <MicIcon size={16} />
            <span>{listening ? copy.ask.micListening : copy.ask.micAsk}</span>
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading || !question.trim()}>
            {copy.ask.submit}
          </button>
        </form>

        <div className="prompt-list-wrap">
          <div className="section-label">{copy.ask.quickTitle}</div>
          <div className="prompt-list">
            {copy.ask.quickQuestions.map((item) => (
              <button
                key={item}
                type="button"
                className="prompt-row"
                onClick={() => {
                  setQuestion(item);
                  submitQuestion(item);
                }}
              >
                <span>{item}</span>
                <span aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && <section className="panel panel-error">{error}</section>}

      {response && (
        <section className="panel panel-calm" aria-live="polite">
          <div className="row-between">
            <h3 className="panel-title">{copy.ask.answerTitle}</h3>
            <button
              type="button"
              className="btn btn-subtle btn-compact"
              onClick={() => speakText(response.spoken_text, response.language, true)}
            >
              <VolumeIcon size={15} />
              <span>{copy.session.replayVoice}</span>
            </button>
          </div>
          <p className="answer-body">{response.answer}</p>
        </section>
      )}
    </div>
  );
}

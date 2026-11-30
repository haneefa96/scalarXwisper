import type { UiCopy } from "../i18n";
import type { AnalysisResult, LanguageCode } from "../types";
import { AlertIcon, VolumeIcon } from "./Icons";

interface RiskCardProps {
  result: AnalysisResult | null;
  errorMessage: string | null;
  language: LanguageCode;
  copy: UiCopy;
  onSpeakAction: (text: string) => void;
  onConfirmSignal?: (confirmed: boolean) => void;
}

export function RiskCard({
  result,
  errorMessage,
  copy,
  onSpeakAction,
  onConfirmSignal,
}: RiskCardProps) {
  if (errorMessage) {
    return (
      <section className="panel panel-error" aria-live="polite">
        <div className="row-start">
          <AlertIcon />
          <h3 className="panel-title">{copy.risk.heading}</h3>
        </div>
        <p className="error-text">{errorMessage}</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="panel" aria-live="polite">
        <h3 className="panel-title">{copy.risk.heading}</h3>
        <p className="muted-text">{copy.risk.noAssessmentYet}</p>
      </section>
    );
  }

  const level = result.risk_level;
  const uncertaintyReason = result.diagnostics.uncertainty_reason;

  return (
    <section className={`panel risk-panel risk-${level}`} aria-live="polite">
      <div className="row-between">
        <div>
          <div className="section-label">{copy.risk.heading}</div>
          <div className={`risk-label risk-text-${level}`}>{copy.riskLevels[level]}</div>
        </div>
        <button
          type="button"
          className="btn btn-subtle btn-compact"
          onClick={() => onSpeakAction(result.recommended_action)}
        >
          <VolumeIcon size={15} />
          <span>{copy.session.replayVoice}</span>
        </button>
      </div>

      {level === "unable_to_assess" && uncertaintyReason && (
        <p className="subtle-note">{copy.uncertainty[uncertaintyReason]}</p>
      )}

      {level === "low" && <p className="subtle-note">{copy.risk.lowNotice}</p>}

      {result.needs_confirmation && onConfirmSignal && (
        <div className="confirm-strip">
          <p className="confirm-heading">{copy.session.confirmationTitle}</p>
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-danger btn-compact"
              onClick={() => onConfirmSignal(true)}
            >
              {copy.session.confirmationYes}
            </button>
            <button
              type="button"
              className="btn btn-subtle btn-compact"
              onClick={() => onConfirmSignal(false)}
            >
              {copy.session.confirmationNo}
            </button>
          </div>
        </div>
      )}

      {result.signals.length > 0 && (
        <ul className="signal-stack">
          {result.signals.map((signal, index) => (
            <li key={`${signal.type}-${index}`} className="signal-row">
              <div className="signal-name">{copy.signals[signal.type]}</div>
              <blockquote className="quote-line">
                {copy.risk.evidenceLabel}: "{signal.evidence}"
              </blockquote>
              <p className="signal-desc">{signal.explanation}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="next-action">
        <div className="section-label">{copy.risk.actionLabel}</div>
        <p className="next-action-text">{result.recommended_action}</p>
      </div>
    </section>
  );
}

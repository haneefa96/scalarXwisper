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
      <section className="card card-error" aria-live="polite">
        <div className="card-header-row">
          <AlertIcon />
          <h2>{copy.risk.heading}</h2>
        </div>
        <p className="error-text">{errorMessage}</p>
      </section>
    );
  }

  if (!result) {
    return (
      <section className="card card-neutral" aria-live="polite">
        <h2>{copy.risk.heading}</h2>
        <p className="muted-text">{copy.risk.noAssessmentYet}</p>
      </section>
    );
  }

  const level = result.risk_level;
  const cardTone =
    level === "unable_to_assess"
      ? "card-neutral"
      : level === "high"
        ? "card-high"
        : level === "medium"
          ? "card-medium"
          : "card-low";

  const uncertaintyReason = result.diagnostics.uncertainty_reason;

  return (
    <section className={`card ${cardTone}`} aria-live="polite">
      <div className="card-header-row spread">
        <div>
          <span className="eyebrow">{copy.risk.heading}</span>
          <h2 className="risk-title">
            <span className={`risk-pill risk-pill-${level}`}>{copy.riskLevels[level]}</span>
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-compact"
          onClick={() => onSpeakAction(result.recommended_action)}
        >
          <VolumeIcon size={16} />
          <span>{copy.session.replayVoice}</span>
        </button>
      </div>

      {level === "unable_to_assess" && uncertaintyReason && (
        <p className="uncertainty-box">{copy.uncertainty[uncertaintyReason]}</p>
      )}

      {level === "low" && <p className="low-notice">{copy.risk.lowNotice}</p>}

      {result.needs_confirmation && onConfirmSignal && (
        <div className="confirmation-box">
          <p className="confirmation-title">{copy.session.confirmationTitle}</p>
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
              className="btn btn-secondary btn-compact"
              onClick={() => onConfirmSignal(false)}
            >
              {copy.session.confirmationNo}
            </button>
          </div>
        </div>
      )}

      {result.signals.length > 0 && (
        <ul className="signal-list">
          {result.signals.map((signal, index) => (
            <li key={`${signal.type}-${index}`} className="signal-item">
              <div className="signal-type">{copy.signals[signal.type]}</div>
              <blockquote className="signal-evidence">
                <span className="evidence-label">{copy.risk.evidenceLabel}:</span> "{signal.evidence}"
              </blockquote>
              <p className="signal-explanation">{signal.explanation}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="action-box">
        <div className="action-label">{copy.risk.actionLabel}</div>
        <p className="action-text">{result.recommended_action}</p>
      </div>
    </section>
  );
}

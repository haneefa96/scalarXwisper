import type { UiCopy } from "../i18n";

interface HelpViewProps {
  copy: UiCopy;
}

export function HelpView({ copy }: HelpViewProps) {
  return (
    <div className="narrow-col stack-lg">
      <section className="panel helpline-panel">
        <div className="section-label">{copy.help.helplineTitle}</div>
        <p className="muted-text">{copy.help.helplineBody}</p>
        <div className="helpline-actions">
          <a href="tel:1930" className="helpline-call">
            Call {copy.help.helplineNumber}
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className="btn btn-subtle"
          >
            {copy.help.portalLabel}
          </a>
        </div>
        <p className="subtle-note">{copy.help.disclaimer}</p>
      </section>

      <section className="panel">
        <h2 className="panel-title">{copy.help.stepsTitle}</h2>
        <ol className="plain-list ordered">
          {copy.help.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="panel">
        <h3 className="panel-title">{copy.help.verifyTitle}</h3>
        <ul className="plain-list">
          {copy.help.verifyPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

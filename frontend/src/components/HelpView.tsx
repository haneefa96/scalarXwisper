import type { UiCopy } from "../i18n";

interface HelpViewProps {
  copy: UiCopy;
}

export function HelpView({ copy }: HelpViewProps) {
  return (
    <div className="stack-lg">
      <section className="card">
        <h2>{copy.help.title}</h2>
        <h3>{copy.help.stepsTitle}</h3>
        <ol className="clean-list">
          {copy.help.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="card">
        <h3>{copy.help.verifyTitle}</h3>
        <ul className="clean-list">
          {copy.help.verifyPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </section>

      <section className="card card-high">
        <h3>{copy.help.helplineTitle}</h3>
        <p>{copy.help.helplineBody}</p>
        <div className="helpline-box">
          <a href="tel:1930" className="helpline-number">
            {copy.help.helplineNumber}
          </a>
          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
          >
            {copy.help.portalLabel}
          </a>
        </div>
        <p className="muted-text">{copy.help.disclaimer}</p>
      </section>
    </div>
  );
}

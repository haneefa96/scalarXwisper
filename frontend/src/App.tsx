import { useEffect, useState } from "react";
import { fetchHealth } from "./api/client";
import { AskView } from "./components/AskView";
import { HelpView } from "./components/HelpView";
import { MicIcon, ShieldIcon, VolumeIcon } from "./components/Icons";
import { SessionView } from "./components/SessionView";
import { TrustedContactView } from "./components/TrustedContactView";
import { LANGUAGE_OPTIONS, UI_COPY } from "./i18n";
import type { ActiveTab, AnalysisSignal, HealthResponse, LanguageCode } from "./types";
import { stopSpeaking } from "./utils/speech";

export function App() {
  const [language, setLanguage] = useState<LanguageCode>("en-IN");
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [sessionMode, setSessionMode] = useState<"live" | "sample">("live");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [sessionSignals, setSessionSignals] = useState<AnalysisSignal[]>([]);

  const copy = UI_COPY[language];

  useEffect(() => {
    fetchHealth()
      .then((res) => {
        setHealth(res);
        setHealthError(false);
      })
      .catch(() => setHealthError(true));
  }, []);

  const handleToggleVoice = () => {
    if (voiceEnabled) {
      stopSpeaking();
    }
    setVoiceEnabled((v) => !v);
  };

  const openSession = (mode: "live" | "sample") => {
    setSessionMode(mode);
    setActiveTab("session");
  };

  const handleSignalsUpdate = (incoming: AnalysisSignal[]) => {
    setSessionSignals((prev) => {
      const existing = new Set(prev.map((s) => `${s.type}:${s.evidence}`));
      const next = [...prev];
      for (const sig of incoming) {
        const key = `${sig.type}:${sig.evidence}`;
        if (!existing.has(key)) {
          next.push(sig);
          existing.add(key);
        }
      }
      return next;
    });
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">
              <ShieldIcon size={22} />
            </span>
            <div>
              <div className="brand-title">{copy.appTitle}</div>
              <div className="brand-sub">{copy.tagline}</div>
            </div>
          </div>

          <div className="topbar-controls">
            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <select
              id="lang-select"
              className="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary btn-compact"
              onClick={handleToggleVoice}
              aria-pressed={voiceEnabled}
            >
              <VolumeIcon size={16} muted={!voiceEnabled} />
              <span>{voiceEnabled ? copy.voiceToggle.on : copy.voiceToggle.off}</span>
            </button>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary navigation">
          {(
            [
              ["home", copy.nav.home],
              ["session", copy.nav.session],
              ["ask", copy.nav.ask],
              ["contact", copy.nav.contact],
              ["help", copy.nav.help],
            ] as const
          ).map(([tab, label]) => (
            <button
              key={tab}
              type="button"
              className={`nav-tab ${activeTab === tab ? "nav-tab-active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main-content">
        {activeTab === "home" && (
          <div className="stack-lg">
            <section className="card hero-card">
              <h1>{copy.home.headline}</h1>
              <p className="hero-desc">{copy.home.description}</p>

              <div className="btn-row">
                <button type="button" className="btn btn-primary" onClick={() => openSession("live")}>
                  <MicIcon />
                  <span>{copy.home.startProtection}</span>
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => openSession("sample")}>
                  {copy.home.trySample}
                </button>
              </div>
            </section>

            <section className="card">
              <h2>{copy.home.consentTitle}</h2>
              <ul className="clean-list">
                {copy.home.consentBullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="notice-muted">{copy.home.limitationNote}</p>
            </section>

            <section className="card card-neutral">
              <div className="card-header-row spread">
                <span className="eyebrow">{copy.home.systemStatus}</span>
                <span className={healthError ? "status-pill status-err" : "status-pill status-ok"}>
                  {healthError ? "unreachable" : health?.status ?? "checking"}
                </span>
              </div>
              {health && (
                <div className="provider-grid">
                  <span>STT: {health.providers.stt}</span>
                  <span>LLM: {health.providers.analysis}</span>
                  <span>Supabase: {health.providers.supabase}</span>
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === "session" && (
          <SessionView
            mode={sessionMode}
            language={language}
            voiceEnabled={voiceEnabled}
            sttConfigured={health?.providers.stt === "configured"}
            copy={copy}
            activeSessionId={activeSessionId}
            onSessionChange={setActiveSessionId}
            onSignalsUpdate={handleSignalsUpdate}
            onSwitchMode={setSessionMode}
          />
        )}

        {activeTab === "ask" && (
          <AskView
            language={language}
            voiceEnabled={voiceEnabled}
            signals={sessionSignals}
            copy={copy}
          />
        )}

        {activeTab === "contact" && (
          <TrustedContactView sessionId={activeSessionId} copy={copy} />
        )}

        {activeTab === "help" && <HelpView copy={copy} />}
      </main>
    </div>
  );
}

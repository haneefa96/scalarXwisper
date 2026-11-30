import { useEffect, useState } from "react";
import { fetchHealth } from "./api/client";
import { AskView } from "./components/AskView";
import { HelpView } from "./components/HelpView";
import {
  HomeIcon,
  LifeBuoyIcon,
  MessageIcon,
  MicIcon,
  PlayIcon,
  ShieldIcon,
  UserCheckIcon,
  VolumeIcon,
} from "./components/Icons";
import { SessionView } from "./components/SessionView";
import { TrustedContactView } from "./components/TrustedContactView";
import { LANGUAGE_OPTIONS, UI_COPY } from "./i18n";
import type { ActiveTab, AnalysisSignal, HealthResponse, LanguageCode } from "./types";
import { stopSpeaking } from "./utils/speech";

export function App() {
  const [language, setLanguage] = useState<LanguageCode>("en-IN");
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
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

  const navItems: { id: ActiveTab; label: string; icon: JSX.Element }[] = [
    { id: "home", label: copy.nav.home, icon: <HomeIcon /> },
    { id: "session", label: copy.nav.session, icon: <MicIcon /> },
    { id: "sample", label: copy.nav.sample, icon: <PlayIcon /> },
    { id: "ask", label: copy.nav.ask, icon: <MessageIcon /> },
    { id: "contact", label: copy.nav.contact, icon: <UserCheckIcon /> },
    { id: "help", label: copy.nav.help, icon: <LifeBuoyIcon /> },
  ];

  const pageTitle = navItems.find((item) => item.id === activeTab)?.label ?? copy.appTitle;

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-emblem">
            <ShieldIcon size={20} />
          </span>
          <div>
            <div className="brand-name">{copy.appTitle}</div>
            <div className="brand-tagline">{copy.tagline}</div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${activeTab === item.id ? "is-active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-control">
            <label htmlFor="lang-select" className="control-label">
              Language
            </label>
            <select
              id="lang-select"
              className="control-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeLabel}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-subtle btn-full"
            onClick={handleToggleVoice}
            aria-pressed={voiceEnabled}
          >
            <VolumeIcon size={16} muted={!voiceEnabled} />
            <span>{voiceEnabled ? copy.voiceToggle.on : copy.voiceToggle.off}</span>
          </button>

          <div className="sidebar-status">
            <span className={`dot ${healthError ? "dot-error" : "dot-ok"}`} />
            <span>
              {copy.home.systemStatus}:{" "}
              {healthError ? "Unavailable" : health?.status === "ok" ? "Ready" : "Checking"}
            </span>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="workspace-header">
          <h1 className="workspace-title">{pageTitle}</h1>
          <div className="mobile-controls">
            <select
              aria-label="Language"
              className="control-select compact-select"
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
              className="btn btn-subtle btn-compact"
              onClick={handleToggleVoice}
              aria-pressed={voiceEnabled}
              aria-label={voiceEnabled ? copy.voiceToggle.on : copy.voiceToggle.off}
            >
              <VolumeIcon size={16} muted={!voiceEnabled} />
            </button>
          </div>
        </header>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mobile-nav-item ${activeTab === item.id ? "is-active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="workspace-body">
          {activeTab === "home" && (
            <div className="stack-lg">
              <section className="panel hero-panel">
                <h2 className="hero-heading">{copy.home.headline}</h2>
                <p className="lead-text">{copy.home.description}</p>

                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setActiveTab("session")}
                  >
                    <MicIcon size={17} />
                    <span>{copy.home.startProtection}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-subtle"
                    onClick={() => setActiveTab("sample")}
                  >
                    <PlayIcon size={17} />
                    <span>{copy.home.trySample}</span>
                  </button>
                </div>

                <p className="subtle-note">{copy.home.limitationNote}</p>
              </section>

              <div className="two-col">
                <section className="panel">
                  <h3 className="panel-title">{copy.home.consentTitle}</h3>
                  <ul className="plain-list">
                    {copy.home.consentBullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>

                <section className="panel">
                  <h3 className="panel-title">{copy.home.systemStatus}</h3>
                  {healthError ? (
                    <p className="error-text">Unable to reach backend service.</p>
                  ) : (
                    <dl className="kv-list">
                      <div className="kv-row">
                        <dt>Speech recognition</dt>
                        <dd>{health?.providers.stt === "configured" ? "Connected" : "Browser fallback"}</dd>
                      </div>
                      <div className="kv-row">
                        <dt>Scam analysis</dt>
                        <dd>{health?.providers.analysis === "configured" ? "LLM active" : "Local rules"}</dd>
                      </div>
                      <div className="kv-row">
                        <dt>Voice output</dt>
                        <dd>Browser speech</dd>
                      </div>
                      <div className="kv-row">
                        <dt>Optional cloud sync</dt>
                        <dd>{health?.providers.supabase === "configured" ? "Configured" : "Off"}</dd>
                      </div>
                    </dl>
                  )}
                </section>
              </div>
            </div>
          )}

          {(activeTab === "session" || activeTab === "sample") && (
            <SessionView
              mode={activeTab === "sample" ? "sample" : "live"}
              language={language}
              voiceEnabled={voiceEnabled}
              sttConfigured={health?.providers.stt === "configured"}
              copy={copy}
              activeSessionId={activeSessionId}
              onSessionChange={setActiveSessionId}
              onSignalsUpdate={handleSignalsUpdate}
              onSwitchMode={(nextMode) => setActiveTab(nextMode === "sample" ? "sample" : "session")}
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
    </div>
  );
}

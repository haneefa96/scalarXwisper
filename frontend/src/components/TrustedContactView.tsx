import { useState } from "react";
import { confirmAlert, previewAlert } from "../api/client";
import type { UiCopy } from "../i18n";
import type { AlertConfirmResponse, AlertPreviewResponse } from "../types";

interface TrustedContactViewProps {
  sessionId: string | null;
  copy: UiCopy;
}

export function TrustedContactView({ sessionId, copy }: TrustedContactViewProps) {
  const [contactName, setContactName] = useState("");
  const [channel, setChannel] = useState<"sms" | "whatsapp">("sms");
  const [preview, setPreview] = useState<AlertPreviewResponse | null>(null);
  const [confirmResult, setConfirmResult] = useState<AlertConfirmResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || !contactName.trim()) return;
    setBusy(true);
    setError(null);
    setConfirmResult(null);
    try {
      const res = await previewAlert(sessionId, contactName.trim(), channel);
      setPreview(res);
    } catch {
      setError("Could not generate alert preview.");
    } finally {
      setBusy(false);
    }
  };

  const handleConfirm = async () => {
    if (!sessionId || !preview) return;
    setBusy(true);
    setError(null);
    try {
      const res = await confirmAlert(sessionId, preview.to, preview.channel, preview.body);
      setConfirmResult(res);
    } catch {
      setError("Alert confirmation request failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="narrow-col stack-lg">
      <section className="panel">
        <h2 className="panel-title">{copy.contact.title}</h2>
        <p className="muted-text">{copy.contact.subtitle}</p>

        {!sessionId ? (
          <p className="subtle-note">{copy.contact.needsSession}</p>
        ) : (
          <form onSubmit={handlePreview} className="stack-md">
            <div className="two-col-tight">
              <div className="field-group">
                <label htmlFor="contact-name">{copy.contact.nameLabel}</label>
                <input
                  id="contact-name"
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={copy.contact.namePlaceholder}
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="contact-channel">{copy.contact.channelLabel}</label>
                <select
                  id="contact-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as "sms" | "whatsapp")}
                >
                  <option value="sms">SMS</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
            </div>
            <div>
              <button type="submit" className="btn btn-primary" disabled={busy || !contactName.trim()}>
                {copy.contact.previewButton}
              </button>
            </div>
          </form>
        )}
      </section>

      {error && <section className="panel panel-error">{error}</section>}

      {preview && (
        <section className="panel panel-warn" aria-live="polite">
          <h3 className="panel-title">{copy.contact.previewTitle}</h3>
          <p className="muted-text">
            {preview.to} · {preview.channel.toUpperCase()}
          </p>
          <blockquote className="quote-line">{preview.body}</blockquote>
          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={handleConfirm} disabled={busy}>
              {copy.contact.confirmButton}
            </button>
            <button
              type="button"
              className="btn btn-subtle"
              onClick={() => {
                setPreview(null);
                setConfirmResult(null);
              }}
            >
              {copy.contact.cancelButton}
            </button>
          </div>
        </section>
      )}

      {confirmResult && (
        <section className={`panel ${confirmResult.sent ? "panel-calm" : ""}`} aria-live="polite">
          <p className="next-action-text">
            {confirmResult.sent ? copy.contact.sentNotice : copy.contact.previewOnlyNotice}
          </p>
        </section>
      )}
    </div>
  );
}

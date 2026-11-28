# Kavach API Contract (v0.1)

Agreed between Workstream 1 (frontend, `frontend/`) and Workstream 2 (backend, `backend/`).
Both sides implement against this document. Changing it requires agreement from both.

**Origin model:** the browser always talks to one origin. In development Vite proxies
`/api` and `/ws` to `http://127.0.0.1:8000`; in Docker, nginx proxies to `http://backend:8000`.

**Language codes:** `en-IN`, `hi-IN`, `kn-IN`. Anything else → `unsupported_language`.

**Secrets:** no OTP, PIN, password, CVV or full banking credential is ever requested or
stored. Audio is never persisted. Transcripts are not persisted by default.

---

## 1. REST

### `GET /api/v1/health`

```json
{ "status": "ok", "version": "0.1.0", "environment": "development",
  "providers": { "stt": "configured", "analysis": "missing", "supabase": "missing" } }
```

`configured` / `missing` only. Never contains a key value.
**Implemented in Chunk 1.**

### `POST /api/v1/sessions`

```json
// request
{ "language": "hi-IN" }
// 201
{ "session_id": "uuid", "language": "hi-IN", "started_at": "2026-11-28T09:00:00Z" }
```

A session is only created after a user action. No session → no listening state.

### `DELETE /api/v1/sessions/{id}`

```json
// 200
{ "session_id": "uuid", "stopped_at": "2026-11-28T09:04:12Z",
  "summary": { "risk_level": "high", "signal_count": 2 } }
```

Stops the session. Frontend must call this on Stop and on unload.

### `POST /api/v1/analyze`

Text-only analysis path. Used by sample scenarios and as the fallback when streaming is
unavailable. Does not require a live microphone.

```json
// request
{ "text": "Do not disconnect. Share the OTP to verify your account.",
  "language": "en-IN", "session_id": "uuid-or-null" }
// 200 -> AnalysisResult (section 3)
```

### `POST /api/v1/ask`

```json
// request
{ "question": "Why are they asking for my OTP?", "language": "en-IN",
  "context": [ { "type": "otp_request", "evidence": "Share the OTP" } ] }
// 200
{ "answer": "...", "spoken_text": "...", "language": "en-IN", "audio_url": null }
```

`spoken_text` is what the frontend passes to speech synthesis. `audio_url` is `null` while
TTS is browser-side (Chunk 3).

### `GET /api/v1/scenarios`

Synthetic sample calls, always labelled as samples in the UI.

```json
{ "scenarios": [ { "id": "otp_police_call", "title": "Police impersonation + OTP request",
                   "language": "en-IN", "synthetic": true,
                   "turns": [ { "speaker": "caller", "text": "..." } ] } ] }
```

### `POST /api/v1/sessions/{id}/alert/preview`

```json
// request
{ "contact_name": "Asha", "channel": "sms" }
// 200
{ "to": "Asha", "channel": "sms", "body": "...", "send_supported": false }
```

### `POST /api/v1/sessions/{id}/alert/confirm`

```json
// 200 when no real provider is configured
{ "sent": false, "reason": "preview_only" }
```

Never returns `sent: true` unless a real messaging provider actually accepted the message.
The frontend shows **"Preview only — not sent"** in that case.

---

## 2. WebSocket `/ws/session?language=hi-IN&session_id=<uuid>`

Client → server frames:

```json
{ "type": "audio_chunk", "seq": 12, "mime": "audio/webm;codecs=opus", "data_b64": "..." }
{ "type": "text_turn", "text": "...", "is_final": true }
{ "type": "ask", "request_id": "uuid", "question": "...", "language": "hi-IN" }
{ "type": "stop" }
```

`audio_chunk` constraints: ≤ 256 KB decoded per frame, `mime` limited to
`audio/webm;codecs=opus` and `audio/wav`. Server drops and reports oversized frames.

Server → client frames:

```json
{ "type": "session_started", "session_id": "...", "language": "hi-IN" }
{ "type": "transcript", "segment_id": "uuid", "text": "...", "is_final": false, "confidence": 0.72 }
{ "type": "analysis", "segment_id": "uuid", "result": { } }
{ "type": "answer", "request_id": "uuid", "answer": "...", "spoken_text": "...", "language": "hi-IN" }
{ "type": "status", "state": "listening", "detail": null }
{ "type": "error", "code": "stt_unavailable", "message": "...", "retryable": true }
```

`state` ∈ `listening | processing | paused | stopped`.

`code` ∈ `stt_unavailable | analysis_unavailable | low_confidence | unsupported_language |
bad_audio | oversized_audio | rate_limited | internal_error`.

---

## 3. `AnalysisResult`

```json
{
  "risk_level": "low",
  "confidence": 0.0,
  "signals": [
    { "type": "otp_request",
      "evidence": "verbatim substring of the transcript",
      "explanation": "Legitimate staff should never ask you to disclose an OTP." }
  ],
  "recommended_action": "Do not share the OTP. Stop the interaction and verify independently.",
  "needs_confirmation": false,
  "language": "en-IN",
  "diagnostics": { "uncertainty_reason": null }
}
```

- `risk_level` ∈ `low | medium | high | unable_to_assess`.
- `signal.type` ∈ `otp_request | money_transfer | remote_access | threat | impersonation | secrecy`.
- `evidence` must be a real substring of the analysed transcript — never invented.
- `confidence` is 0–1 and is **not** a probability of safety.
- `unable_to_assess` must carry a non-null `diagnostics.uncertainty_reason`
  (`low_transcription_confidence`, `insufficient_audio`, `unsupported_language`,
  `analysis_failed`, `empty_transcript`).
- `needs_confirmation: true` asks the frontend to obtain user confirmation (for example
  "Did the caller ask you to share an OTP?") before escalating.

### Rendering rules the frontend must follow

1. `unable_to_assess` → show "Unable to assess" plus the reason. Never a risk colour.
2. `low` → "No known warning sign found in this conversation. Low risk does not mean safe."
3. Every signal is shown with its evidence quote and explanation.
4. `recommended_action` is always displayed and always speaks.
5. On any `error` frame, no risk level is displayed.

### Backend validation rules

Malformed provider output, missing fields, non-substring evidence, unknown enum values and
provider timeouts all resolve to `unable_to_assess` with `analysis_failed`. The backend
never emits a partially valid result.

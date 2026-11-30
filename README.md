# Kavach

**Real-time, consent-based voice scam intervention assistant for Indian languages.**

Kavach listens only during an explicit, user-started microphone session, transcribes suspicious phone conversations, detects coercion and credential-theft tactics in context, explains *why* a request is risky with verbatim evidence, and speaks clear next-step guidance in **English (India)**, **Hindi**, and **Kannada**.

---

## Why Kavach

Phone scams in India rely on urgency, fear, and impersonation (police, CBI, customs, bank KYC, courier) to extract OTPs, UPI approvals, or remote-access app installs before the victim has time to think. Caller-ID databases only flag known numbers; Kavach analyzes *what is being said* mid-conversation and acts as a calm second voice on the user's side.

---

## Tech Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | React 18, TypeScript, Vite | Multilingual UI (`en-IN`, `hi-IN`, `kn-IN`), Web Audio level/silence meter, Web Speech TTS/recognition fallback |
| Edge / Proxy | Nginx (`nginx:1.27-alpine`) | Single-origin serving (`/`), reverse proxy for `/api/` and WebSocket `/ws/` |
| Backend | Python 3.11, FastAPI, Pydantic v2, `httpx` | Session lifecycle, REST + WebSocket streaming, schema validation, provider adapters |
| Speech-to-Text | Sarvam AI (`saaras:v4`) / OpenAI-compatible Whisper | Replaceable `STTProvider` adapter (falls back to browser `SpeechRecognition` when unconfigured) |
| Scam Analysis & Q&A | Gemini (`gemini-3-flash-preview` via OpenAI-compat) + Deterministic Rule Engine | Structured signal extraction, verbatim evidence validation, localized safety Q&A |
| Persistence (Optional) | Supabase Postgres + RLS | Opt-in user preferences and saved summaries (`supabase/migrations/001_kavach_schema.sql`) |
| Runtime | Docker Compose | Multi-container local and self-hosted deployment with health checks |

---

## Architecture

```text
Browser (React + TS)
  |-- HTTPS / WSS (single origin :8080) --> Nginx
  |                                          |-- /      --> Static SPA (dist/)
  |                                          |-- /api/  --> FastAPI (:8000)
  |                                          |-- /ws/   --> FastAPI WebSocket (/ws/session)
                                                               |
                                                               +--> STTProvider (Sarvam / Whisper)
                                                               +--> Scam Analyzer (Gemini LLM / Rules)
                                                               +--> Supabase PostgREST (optional, RLS)
```

---

## Key Capabilities & Safety Guarantees

- **6 Scam Signal Categories:** Detects `otp_request`, `money_transfer`, `remote_access`, `threat`, `impersonation`, and `secrecy`, attaching verbatim transcript quotes as `evidence`.
- **Fail-Safe Uncertainty:** Empty, short, low-confidence, or failed analyses resolve to `unable_to_assess` instead of guessing; `low` risk explicitly states *"Low risk does not mean safe."*
- **Voice-First Q&A (`Ask Kavach`):** Contextual answers in the active language, spoken aloud via browser `speechSynthesis`.
- **Consent & Privacy:** Microphone capture starts only on user action and stops immediately on `Stop`; no raw audio or transcripts are persisted by default; Kavach never asks for OTPs, PINs, CVVs, or banking credentials.
- **Honest Boundaries:** Browsers cannot silently tap ordinary cellular calls—users put calls on speakerphone or test with clearly labelled synthetic scenarios (`/api/v1/scenarios`). Trusted-contact alerts stay in **"Preview only — not sent"** mode unless `ALERT_WEBHOOK_URL` is configured. Financial cyber-fraud guidance points to helpline **1930** and `cybercrime.gov.in` without claiming Kavach files reports.

---

## Quick Start

### 1. Docker Compose (recommended)

```bash
cp .env.example .env      # optional; built-in rules work even without external keys
docker compose up --build
```

- App & API proxy: `http://localhost:8080`
- Backend health check: `http://localhost:8080/api/v1/health`

### 2. Local Development (no Docker)

**Backend:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (Vite proxies `/api` and `/ws` to `http://127.0.0.1:8000`).

---

## Environment Configuration

All secrets stay server-side in `.env` (git-ignored). See [.env.example](.env.example).

| Variable | Purpose | Default / Options |
|---|---|---|
| `STT_PROVIDER`, `STT_API_KEY`, `STT_MODEL`, `STT_BASE_URL` | Server-side speech-to-text | `none` \| `sarvam` \| `openai_compatible` |
| `ANALYSIS_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`, `LLM_REASONING_EFFORT` | Scam detection & Q&A engine | `rules` \| `llm` \| `none` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Optional user preferences & summaries | Unset (returns `503` cleanly) |
| `ALERT_WEBHOOK_URL`, `ALERT_WEBHOOK_TOKEN` | Optional live SMS/WhatsApp webhook | Unset (`preview_only`) |
| `CORS_ALLOW_ORIGINS` | Allowed browser origins | Localhost dev & Compose ports |

Full REST and WebSocket payload schemas are documented in [docs/API_CONTRACT.md](docs/API_CONTRACT.md).

---

## Project Layout

```text
backend/
  app/api/              health, REST routes, WebSocket /ws/session
  app/services/         STT adapters, LLM client, scam analysis, Q&A, scenarios, alerts, Supabase
  tests/                Pytest unit, contract, and WebSocket suite
frontend/
  src/api/              Typed REST client & WebSocket URL builder
  src/components/       SessionView, RiskCard, AskView, TrustedContactView, HelpView
  src/utils/            Web Speech synthesis, recognition, and audio helpers
  src/i18n.ts           English (India), Hindi, Kannada translations
  nginx.conf            SPA + reverse proxy configuration
supabase/migrations/    RLS-enabled Postgres schema (001_kavach_schema.sql)
docs/API_CONTRACT.md    Agreed REST & WebSocket contract
docker-compose.yml      Backend + Nginx frontend orchestration
```

---

## Development Note (Wispr Flow)

Wispr Flow was used during the development workflow to dictate prompts, test scenarios, and documentation. Kavach does not claim or embed an unauthorized runtime Wispr Flow SDK.

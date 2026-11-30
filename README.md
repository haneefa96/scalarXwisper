# Kavach — A Voice-First Scam Intervention Assistant

Kavach listens to a suspicious phone conversation **only after you explicitly start a
session**, identifies scam tactics in context, explains *why* a statement is risky, and
gives a safe next action in plain language.

This repository is built incrementally against `KAVACH_PROJECT_GUIDE.md`. That guide is the
single source of truth for scope, safety rules and verification gates.

## Honest status

| Area | Status |
|---|---|
| FastAPI backend, REST API, WebSocket `/ws/session`, CORS | **Implemented and tested** |
| React + TypeScript + Vite frontend (`en-IN`, `hi-IN`, `kn-IN`) | **Implemented and built** |
| Docker Compose (`backend` + `frontend` nginx proxy) | **Implemented and verified** |
| Speech-to-text | **Adapter implemented** (`STT_PROVIDER=openai_compatible` when configured; browser `SpeechRecognition` + phrase input fallback when unconfigured) |
| Scam analysis | **Rule engine implemented** (`ANALYSIS_PROVIDER=rules` by default; optional `llm` + strict schema/evidence validation when `LLM_API_KEY` is set) |
| Text-to-speech | **Browser `speechSynthesis` implemented** |
| Supabase / RLS | **SQL migration + optional REST endpoints implemented** (`supabase/migrations/001_kavach_schema.sql`; returns 503 cleanly when unconfigured) |
| Trusted contact alert | **Preview + confirmation implemented** (returns `Preview only — not sent` unless `ALERT_WEBHOOK_URL` is configured) |
| Public deployment | **Not deployed** — runs locally via Docker Compose or Vite/Uvicorn |

Nothing in this repository fakes a live phone-call monitor. Kavach is a consent-based
microphone session; a browser cannot access ordinary cellular call audio.

## Layout

```
backend/
  app/config.py               Environment-only settings; provider keys never leave the server
  app/schemas.py              Pydantic v2 contract models
  app/api/                    health, REST routes, WebSocket /ws/session
  app/services/               STT adapter, scam analysis, Q&A, scenarios, alerts, Supabase
  tests/                      Pytest suite
frontend/
  src/api/client.ts           Typed REST and WebSocket URL client
  src/components/             Session, RiskCard, Ask, TrustedContact, Help views
  src/i18n.ts                 English (India), Hindi, Kannada UI copy
  src/utils/speech.ts         Web Speech API synthesis/recognition helpers
  nginx.conf                  Proxies /api/ and /ws/ to backend:8000
supabase/migrations/          RLS-protected user_preferences and saved_summaries schema
docs/API_CONTRACT.md          Agreed REST + WebSocket contract
docker-compose.yml
.env.example
```

## Run locally (no Docker)

Backend:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend (in a second terminal):

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` and `/ws` to `http://127.0.0.1:8000`.

## Run with Docker Compose

```bash
cp .env.example .env      # optional; placeholders are safe to start
docker compose config     # validate
docker compose up --build # starts backend (:8000) and frontend (:8080)
```

Open `http://localhost:8080`. Serving the frontend through nginx keeps the browser on a single origin (`/` + `/api/` + `/ws/`), avoiding CORS exceptions and mixed-content issues behind HTTPS.

## Environment variables

See `.env.example`. All are read from the process environment (or `.env` for local runs).

| Variable | Purpose |
|---|---|
| `APP_ENV`, `LOG_LEVEL` | Runtime mode and log verbosity |
| `BACKEND_PORT`, `FRONTEND_PORT` | Host ports published by Compose |
| `CORS_ALLOW_ORIGINS` | Comma-separated browser origins allowed to call the API |
| `STT_PROVIDER`, `STT_API_KEY`, `STT_MODEL` | Speech-to-text provider (Chunk 3) |
| `ANALYSIS_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY` | Scam analysis provider (Chunk 4) |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | Supabase project (Chunk 5) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only. Never bundled into frontend code |

Never commit a real `.env`. `.env` is git-ignored; only `.env.example` is tracked.

## Safety boundaries

- Microphone capture is explicit, visible and always stoppable.
- Kavach never asks for an OTP, PIN, password, CVV or banking credential.
- Raw audio is not stored; transcripts are not persisted by default.
- A trusted-contact alert is never sent without explicit confirmation, and a preview is
  labelled **"Preview only — not sent"** unless a real provider is configured.
- Low risk means *no known warning sign found*, never "safe".
- Uncertainty is shown as **Unable to assess**, never downgraded to Low.
- If financial cyber fraud is reported, the app points to the official helpline **1930**
  and the National Cyber Crime Reporting Portal. Kavach does not file reports itself.

## Development workflow note (Wispr Flow)

Wispr Flow was used during development for dictating requirements, prompts, test scenarios
and handover notes. It is **not** a runtime component of Kavach: the application does not
call Wispr Flow, and no Wispr Flow API integration exists or is claimed.

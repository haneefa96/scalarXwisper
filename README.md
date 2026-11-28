# Kavach — A Voice-First Scam Intervention Assistant

Kavach listens to a suspicious phone conversation **only after you explicitly start a
session**, identifies scam tactics in context, explains *why* a statement is risky, and
gives a safe next action in plain language.

This repository is built incrementally against `KAVACH_PROJECT_GUIDE.md`. That guide is the
single source of truth for scope, safety rules and verification gates.

## Honest status

| Area | Status |
|---|---|
| FastAPI backend, health endpoint, CORS | **Implemented and tested** (Chunk 1) |
| Docker Compose (backend) | **Implemented** — container verification pending Docker being available on this machine |
| Frontend service in Compose | **Wired but disabled** via the `frontend` profile; requires `frontend/` from Workstream 1 |
| Speech-to-text | **Not implemented** — provider adapter is Chunk 3 |
| Scam analysis | **Not implemented** — Chunk 4 |
| Supabase / RLS | **Not configured** — Chunk 5 |
| Trusted contact alert | **Not implemented** — Chunk 6 |
| Public deployment | **Not done** — Chunk 8 |

Nothing in this repository fakes a live phone-call monitor. Kavach is a consent-based
microphone session; a browser cannot access ordinary cellular call audio.

## Layout

```
backend/            FastAPI service (build context for the backend image)
  app/config.py     Environment-only settings; provider keys never leave the server
  app/api/health.py GET /api/v1/health
  tests/            Pytest suite
docs/API_CONTRACT.md  Agreed REST + WebSocket contract between Workstream 1 and 2
docker-compose.yml
.env.example
```

## Run locally (no Docker)

```bash
cd backend
python -m venv .venv
source .venv/Scripts/activate    # Windows Git Bash;  use .venv/bin/activate on Linux/macOS
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Then check:

```bash
curl http://127.0.0.1:8000/api/v1/health
```

Expected (no providers configured yet):

```json
{"status":"ok","version":"0.1.0","environment":"development",
 "providers":{"stt":"missing","analysis":"missing","supabase":"missing"}}
```

`missing` is intentional and honest: the API reports that no real provider is wired up
instead of inventing a result.

## Run with Docker Compose

```bash
cp .env.example .env      # fill in real values later; placeholders are fine to start
docker compose config     # validate
docker compose up --build # start the backend
```

The backend is published on `${BACKEND_PORT:-8000}` and has a health check that calls
`/api/v1/health` from inside the container.

The `frontend` service is defined but excluded from the default run, because there is no
frontend yet. Do not enable it until Workstream 1 delivers:

```
frontend/Dockerfile      # multi-stage build -> nginx:alpine serving dist/
frontend/nginx.conf      # serve /, proxy_pass /api/ and /ws/ to http://backend:8000
```

Once those exist:

```bash
docker compose --profile frontend up --build
```

Serving the frontend through nginx keeps the browser on a single origin, so no CORS
exceptions and no mixed-content problems on the public HTTPS URL.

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

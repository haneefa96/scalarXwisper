# Kavach

**Consent-based voice scam intervention for Indian phone calls.**

Listens only when you start a session, flags scam pressure tactics in context, and speaks clear guidance in **English (India)**, **Hindi**, and **Kannada**.

---

## Why It Exists

Phone scams in India rely on urgency and impersonation (police, CBI, customs, bank KYC) to force OTPs, UPI approvals, or remote-access installs before the victim can verify.

Caller ID only checks phone numbers. **Kavach checks the conversation itself** and gives calm, spoken next steps in real time.

---

## How It Works

```mermaid
flowchart LR
  User["User Microphone / Speakerphone"] --> UI["React + TypeScript SPA"]
  UI -->|"HTTPS / WSS (:8080)"| Nginx["Nginx Proxy"]
  Nginx -->|"/api/ & /ws/"| API["FastAPI (:8000)"]
  API --> STT["Sarvam / Whisper STT"]
  API --> Analyzer["Gemini LLM / Rule Engine"]
  API -.->|"Optional RLS"| DB["Supabase Postgres"]
```

1. **Start session:** Captures audio only after explicit permission; stops immediately on `Stop`.
2. **Transcribe:** Streams via Sarvam (`saaras:v4`), Whisper, or browser speech recognition.
3. **Analyze:** Evaluates context across 6 tactics and quotes verbatim phrases as evidence.
4. **Guide:** Displays risk (`High`, `Medium`, `Low`, or `Unable to assess`) and speaks safe actions aloud.

---

## Tech Stack

| Layer | Choice |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Web Audio API, Web Speech TTS |
| **Proxy** | Nginx (`nginx:1.27-alpine`) — single origin for SPA, REST, and WebSockets |
| **Backend** | Python 3.11, FastAPI, Pydantic v2, `httpx` |
| **Speech-to-Text** | Sarvam AI (`saaras:v4`), OpenAI-compatible Whisper, or browser fallback |
| **Analysis & Q&A** | Gemini (`gemini-3-flash-preview`) + deterministic contextual rule engine |
| **Database** | Optional Supabase Postgres with Row Level Security |
| **Containers** | Docker Compose with service health checks |

---

## Run in 30 Seconds

```bash
cp .env.example .env      # optional: works out of the box with built-in rules
docker compose up --build
```

Open **`http://localhost:8080`**

---

## Safety & Honest Boundaries

- **Consent-first:** No background cellular call recording; users use speakerphone or clearly labelled sample calls.
- **Zero credential capture:** Never asks for or stores OTPs, PINs, CVVs, or passwords; raw audio is never saved.
- **No false certainty:** Low risk explicitly states *"Low risk does not mean safe."* Ambiguous audio returns `Unable to assess`.
- **Preview-only alerts:** Trusted-contact alerts require confirmation and stay preview-only unless an alert webhook is configured.
- **Official reporting:** Points victims of financial fraud to **1930** and `cybercrime.gov.in` without claiming to file reports.

---

<details>
<summary><strong>Local Development (without Docker)</strong></summary>

**Backend**
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` (Vite proxies `/api` and `/ws` to `:8000`).

</details>

<details>
<summary><strong>Environment Variables & API Contract</strong></summary>

| Variable | Purpose | Options |
|---|---|---|
| `STT_PROVIDER`, `STT_API_KEY`, `STT_MODEL` | Speech-to-text adapter | `none` \| `sarvam` \| `openai_compatible` |
| `ANALYSIS_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY` | Scam detection & Q&A | `rules` \| `llm` \| `none` |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Optional persistence | Unset (`503` cleanly) |
| `ALERT_WEBHOOK_URL`, `ALERT_WEBHOOK_TOKEN` | Optional live SMS/WhatsApp | Unset (`preview_only`) |

Full REST and WebSocket schemas: [docs/API_CONTRACT.md](docs/API_CONTRACT.md)

</details>

<details>
<summary><strong>Repository Layout</strong></summary>

```text
backend/app/api/        Health, REST endpoints, and /ws/session
backend/app/services/   STT, LLM client, analysis rules, Q&A, scenarios, alerts, Supabase
backend/tests/          Pytest unit, contract, and WebSocket tests
frontend/src/           Screens, RiskCard, i18n (en-IN, hi-IN, kn-IN), Web Speech helpers
supabase/migrations/    RLS schema (001_kavach_schema.sql)
docs/API_CONTRACT.md    REST & WebSocket contract
docker-compose.yml      Multi-service orchestration
```

</details>

---

*Development workflow note: Wispr Flow was used during development to dictate prompts, test scenarios, and notes. No runtime Wispr Flow SDK is embedded...*

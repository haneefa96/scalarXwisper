# KAVACH — Project Build & Handover Guide

> **Purpose:** This is the single source of truth for building, testing, deploying, and handing over the Kavach prototype. Any developer or AI coding agent must read this file before changing the project.
>
> **Working rule:** Do not implement the whole project in one pass. Work in small, verifiable chunks. After each chunk, show evidence, report what is real versus mocked, and ask for permission before continuing.

---

## 1. Project overview

### Name
**Kavach — A Voice-First Scam Intervention Assistant**

### One-line description
Kavach helps people recognise and respond safely to suspicious phone conversations by listening with their explicit permission, identifying scam tactics in context, and giving clear spoken guidance in familiar Indian languages.

### Problem
People in India receive calls from individuals impersonating bank employees, police officers, courier services, government officials, or other trusted authorities. Scammers may create urgency or fear, ask for OTPs/PINs, request remote-access app installation, or pressure people to transfer money. A person may struggle to judge the situation while the caller is actively pressuring them.

### Intended users
- Older adults.
- First-time digital banking and UPI users.
- Students and working professionals.
- People with limited digital literacy or limited confidence recognising phone scams.

### Initial language scope
Build the prototype with a clear language architecture. Prioritise:
1. English (Indian English).
2. Hindi.
3. Kannada.

Keep the design extensible for Tamil and Malayalam, but do not claim those languages work until they have been tested. Support natural code-mixing where the selected speech-recognition service can handle it. Preserve common terms such as OTP, UPI, PIN, bank account, remote access, and police.

### Core promise
Kavach is not merely a caller-ID or scam-number detector. It aims to:
1. Understand suspicious statements and behaviours across a conversation.
2. Explain *why* a statement or request is risky.
3. Give the user a safe next action in simple spoken language.
4. Let the user ask questions by voice.
5. Offer a trusted-contact alert only after the user confirms.

Do not claim that Kavach can guarantee a scam detection, prevent a bank transfer, terminate a phone call, or contact authorities automatically.

---

## 2. Important product and technical boundaries

### 2.1 Wispr Flow must be used

Use **Wispr Flow during development** to dictate prompts, requirements, code-edit instructions, test scenarios, documentation, and team handover notes wherever practical. Include a short note in the project README or demo notes stating how Wispr Flow was used in the building workflow, if the hackathon asks for this.

**Do not misrepresent Wispr Flow as Kavach's runtime speech-recognition engine or as an SDK/API integrated into the app.** Wispr Flow is a voice-dictation tool for the builder's workflow. Unless an official, supported integration/API is independently verified, do not invent one or claim the app is connected to Wispr Flow.

Kavach itself must have its own runtime voice input and spoken output:
- Capture microphone audio only after the user grants permission and starts a session.
- Use a real speech-to-text provider behind a replaceable service interface.
- Use text-to-speech for spoken guidance, with a tested fallback.
- Show the transcript and clearly indicate when listening, processing, paused, or stopped.

### 2.2 Phone-call audio limitation

A normal web app cannot silently listen to both sides of an ordinary cellular phone call. Do not promise background cellular-call recording or automatic access to call audio.

For the prototype:
- Use a **consent-based microphone session**. The user can put a call on speaker and deliberately start Kavach's listening session, or use a provided sample-call scenario.
- Show a visible microphone/listening indicator and a Stop button throughout.
- Explain this limitation in the interface or demo.
- Test microphone capture in the actual deployed browser and device.
- If the live call setup is unavailable during evaluation, provide clearly labelled sample-call scenarios. Never present prerecorded or simulated audio as a live phone call.

### 2.3 Safety and privacy
- Never ask the user to enter or speak an actual OTP, PIN, password, CVV, or full banking credentials.
- Do not store raw audio by default.
- Do not persist transcripts unless the user has been clearly informed and the feature is necessary.
- Do not send an alert to a trusted contact without explicit confirmation.
- Never present a risk score as certainty. Include an uncertainty state.
- If speech recognition is unclear, ask the user to repeat or confirm; do not make a high-risk decision from an uncertain transcript.
- Guidance should favour stopping the interaction, not sharing secrets or money, and independently verifying through official contact channels.
- If the user reports financial cyber fraud in India, the app may show the official cyber-fraud helpline **1930** and the official National Cyber Crime Reporting Portal. Do not claim that Kavach itself files a report.

---

## 3. Required user experience

### Main screens
1. **Welcome / Home**
   - Explain Kavach in plain language.
   - Language selection.
   - Primary actions: `Start Protection` and `Try Sample Call`.
   - Privacy and microphone-permission explanation.

2. **Listening Session**
   - Visible state: Not listening / Listening / Processing / Paused / Stopped.
   - Microphone permission and start/stop controls.
   - Live transcript, with a clear indication if a segment is uncertain.
   - Current risk level and concise reason.
   - Never hide the Stop control.

3. **Risk Explanation**
   - Risk level: Low / Medium / High / Unable to assess.
   - The suspicious phrase or behaviour detected.
   - Why it may be risky.
   - Recommended next safe action.
   - Avoid frightening language and unsupported accusations.

4. **Ask Kavach**
   - Voice-first question interaction.
   - Example questions:
     - “Why are they asking for my OTP?”
     - “They say they are from the police. What should I do?”
     - “They are asking me to install an app. Is that safe?”
   - Display the answer as text and speak it aloud.

5. **Trusted Contact**
   - Optional feature.
   - Preview the message and recipient.
   - Require a final confirmation before sending.
   - If real messaging integration is not configured, show a clearly labelled preview/demo action. Do not claim a message was sent.

6. **Help / Safety**
   - Simple steps for ending a suspicious interaction.
   - Independent verification advice.
   - 1930 and official reporting information for users who report financial cyber fraud.

### Example voice flow

| Step | User / caller speech | Kavach behaviour |
|---|---|---|
| 1 | User taps Start Protection and grants microphone permission. | Kavach explains that it will listen only during this visible, user-started session. |
| 2 | Caller: “I am calling from the police department. Your bank account is involved in a case.” | Transcribe the segment and look for authority impersonation and intimidation signals. |
| 3 | Caller: “Do not disconnect. Share the OTP to verify your account.” | Raise a high-risk warning if the transcript is sufficiently clear; identify the OTP request and pressure tactic. |
| 4 | Kavach: “Warning. The caller is asking for an OTP and using authority pressure. Never share an OTP. Stop the interaction and verify independently.” | Speak the warning and show the reason and next action on screen. |
| 5 | User: “Why is this dangerous?” | Answer in the selected language using simple wording, based on the conversation context. |
| 6 | User chooses “Alert trusted contact.” | Show the proposed message and ask for confirmation before any real send action. |
| 7 | User taps Stop. | Stop microphone capture and show a session summary. |

The example is a test scenario, not a claim that a real call is being monitored automatically.

---

## 4. Scam analysis requirements

The first prototype should detect and explain these behaviours:
- Requests for OTP, PIN, password, CVV, or banking credentials.
- Pressure to transfer money, pay a “verification” fee, or approve a UPI request.
- Instructions to install remote-access or screen-sharing applications.
- Threats of arrest, account blocking, legal action, or immediate penalties.
- Impersonation of police, bank staff, courier companies, or government officials.
- Instructions not to disconnect, not to tell family, or to keep the conversation secret.

### Analysis output contract

The backend should return a structured result similar to:

```json
{
  "risk_level": "high",
  "confidence": 0.91,
  "signals": [
    {
      "type": "otp_request",
      "evidence": "Share the OTP to verify your account",
      "explanation": "Legitimate staff should not ask you to disclose an OTP."
    },
    {
      "type": "authority_pressure",
      "evidence": "I am calling from the police department",
      "explanation": "The caller is using claimed authority to create pressure."
    }
  ],
  "recommended_action": "Do not share the OTP. Stop the interaction and verify independently.",
  "needs_confirmation": false
}
```

This is an example schema, not a hardcoded result for every conversation. Validate all model output against a schema. Handle missing, malformed, low-confidence, and unavailable responses safely.

### Risk logic
- **High:** clear request for secrets or money, remote-access instructions, or strong coercive threats.
- **Medium:** suspicious authority claims, urgency, secrecy, or inconsistent explanations without a clear request for money or credentials.
- **Low:** no defined risk signal found in the available transcript. Low does **not** mean safe.
- **Unable to assess:** insufficient audio, low transcription confidence, unsupported language, or analysis failure.

Do not rely on one keyword alone when conversation context changes the meaning. Preserve evidence snippets so the user can see why a warning appeared.

---

## 5. Recommended implementation architecture

Use a simple architecture that can be run locally and deployed with Docker Compose. Before adding a new dependency, explain why it is needed.

### Suggested stack

| Layer | Suggested technology | Responsibility |
|---|---|---|
| Frontend | React + TypeScript + Vite | Responsive user interface, microphone interaction, transcript, risk display, voice questions |
| Backend | Python + FastAPI | Session API, speech provider adapter, analysis orchestration, validation |
| Realtime transport | WebSocket or a simple streaming HTTP approach | Send audio/transcript updates and return analysis events |
| Database / Auth | Supabase Auth + Supabase Postgres | Optional user accounts, preferences, consent records, and explicitly saved session summaries |
| Speech-to-text | A real provider accessed through a backend adapter | Convert microphone audio to text; provider selected after checking language support, latency, cost, and credentials |
| Text-to-speech | Browser speech synthesis initially, with an adapter for a provider if needed | Speak warnings and answers |
| Scam analysis | LLM or a tested rule-plus-LLM pipeline behind a backend service | Identify contextual signals and produce structured explanations |
| Deployment | Docker Compose on a host controlled by the team | Run frontend and backend; connect securely to Supabase |

This is the recommended starting point, not permission to add every possible service. Inspect the existing repository first. Reuse suitable code and dependencies. If the existing stack is already working, do not replace it without explaining the reason and asking permission.

### Supabase rules
- Supabase is a managed cloud service; the app can run in Docker Compose while using Supabase Auth and Postgres remotely.
- Keep Supabase URL and keys in environment variables.
- Never put the Supabase service-role key in frontend code.
- Use Row Level Security (RLS) for user-owned records.
- Do not store audio or sensitive transcript data by default.
- Provide a `.env.example` containing variable names and safe placeholders only. Never commit real secrets.
- The app should show a clear, useful error if Supabase credentials are missing; local development should still support a documented demo mode if practical.

### Docker Compose requirements
The repository must include:
- `Dockerfile` for each app service that needs one.
- `docker-compose.yml` at the repository root.
- `.env.example`.
- A clear startup command and health checks.
- Persistent storage only where genuinely required.
- No secrets committed to Git.

The normal startup path should be documented and tested:

```bash
docker compose up --build
```

The exact services and ports must be confirmed from the actual repository. Do not invent port numbers or assume the app is running until it has been tested.

### Public deployment requirements
- Deploy the same commit/repository version that is submitted for evaluation.
- Use a public HTTPS URL and configure environment variables on the host.
- Run the app using Docker Compose on a host controlled by the team (for example, a VPS).
- Configure restart policies, health checks, logs, and a way to recover after a reboot.
- Test the public URL from a separate browser/device and, if possible, a network outside the host's network.
- Keep the host, domain, credentials, and billing under team control. Check cost and free-tier limits before choosing a provider.
- Do not claim the URL is evaluation-ready until it has been tested and the team has confirmed that it will remain reachable throughout the evaluation window.

---

## 6. Build plan: chunks, gates, and permission rules

**Mandatory agent behaviour**

1. First inspect the existing project folder, files, Git status, current stack, and any existing implementation. Do not overwrite or scaffold blindly.
2. Read this entire guide.
3. Summarise what already exists, what is missing, and any conflicts with this guide.
4. Ask the user exactly which workstream to take:
   - **1 — Workstream 1: Frontend and voice experience**
   - **2 — Workstream 2: Backend, AI, Supabase, and deployment**
5. Do not start implementation until the user selects 1 or 2.
6. Implement only the selected workstream and only its first incomplete chunk.
7. At the end of every chunk, stop and present the verification report described below.
8. Ask explicit permission before moving to the next chunk. Never automatically continue after a successful test.
9. If a test fails, fix only the relevant issue, rerun the failed test, and report the result. Do not mark the chunk complete while required checks fail.
10. If a requirement cannot be implemented, explain why and offer the smallest practical alternative. Do not silently replace a real feature with a mock.

### Chunk 0 — Repository inspection and plan (no implementation)

Tasks:
- Inspect folders, files, package manifests, environment examples, Docker files, Git branch/status, and existing app behaviour.
- Identify existing working, incomplete, mocked, and missing features.
- Identify whether Supabase is already configured.
- Identify any existing speech, LLM, or TTS integrations.
- Propose the smallest implementation sequence based on the actual repository.

**Gate 0:** Provide an inspection summary and ask the user to choose Workstream 1 or 2. Do not edit files in this chunk.

### Chunk 1 — Application foundation and local run

Tasks:
- Establish or repair the frontend/backend connection using the existing stack where possible.
- Add or repair Docker Compose and service health checks.
- Add `.env.example` with placeholders.
- Add a concise local setup section to the project documentation.
- Confirm the app starts with Docker Compose.

**Gate 1 verification:**
- `docker compose config` succeeds.
- `docker compose up --build` starts the required services.
- Frontend loads locally.
- Backend health endpoint responds.
- No secrets are exposed in committed files.
- Report actual commands and results.

### Chunk 2 — Core interface and language selection

Tasks:
- Implement the Home, Listening, Risk Explanation, Ask Kavach, and Help/Safety screens.
- Add English, Hindi, and Kannada language selection.
- Ensure responsive layout and accessible controls.
- Add visible permission, listening, processing, paused, and stopped states.

**Gate 2 verification:**
- All screens are reachable.
- Language selection updates interface labels and response preference where implemented.
- Stop is always accessible during a listening session.
- Test desktop and mobile-sized layouts.
- Identify any untranslated or placeholder text.

### Chunk 3 — Microphone and speech pipeline

Tasks:
- Request microphone permission only after a user action.
- Capture audio only during a visible, user-started session.
- Integrate a real speech-to-text provider behind a replaceable adapter.
- Display partial/final transcript states where supported.
- Add text-to-speech for spoken responses.
- Handle permission denial, silence, noise, network loss, unsupported language, and provider failure.
- Provide sample-call scenarios as a clearly labelled alternative.

**Gate 3 verification:**
- Test with a real microphone on a supported browser/device.
- Confirm audio capture stops when Stop is pressed or the session ends.
- Test at least one English, one Hindi, and one Kannada sample if the selected provider supports them.
- Test one code-mixed sample and one noisy/unclear sample.
- Report provider, model, tested languages, latency observed, and known limitations.
- Do not claim cellular-call integration.

### Chunk 4 — Scam analysis and safe guidance

Tasks:
- Implement the structured analysis contract in Section 4.
- Detect the listed scam behaviours using conversation context.
- Validate model output and handle malformed/low-confidence responses.
- Show evidence, risk level, explanation, and next safe action.
- Ensure “Low” is never presented as “safe”.
- Provide contextual voice Q&A.

**Gate 4 verification:**
- Run a documented set of safe and scam test scenarios.
- Include OTP request, remote-access request, urgent transfer, authority impersonation, secrecy pressure, and benign conversation.
- Report per-scenario expected versus actual results.
- Check for false positives and missed signals.
- Clearly label synthetic test data.
- Do not report a detection percentage unless calculated from recorded test results.

### Chunk 5 — Supabase and persistence

Tasks:
- Configure Supabase Auth only if accounts are needed for the prototype.
- Create the minimum necessary database tables and migrations/SQL scripts.
- Enable and test RLS for user-owned data.
- Store only necessary preferences and explicitly saved summaries.
- Keep secrets on the backend or in the deployment environment.
- Add graceful behaviour if Supabase is unavailable.

**Gate 5 verification:**
- Sign-up/sign-in works if implemented.
- A user cannot read or modify another user's records.
- RLS policies are enabled and tested.
- No service-role key appears in frontend bundles or Git history.
- Confirm whether transcripts/audio are stored; default should be not stored.

### Chunk 6 — Trusted-contact flow and safety details

Tasks:
- Let the user configure or enter a trusted contact only if the feature is included.
- Show the exact proposed alert before sending.
- Require explicit confirmation.
- Integrate a real messaging provider only if credentials and permissions are available.
- Otherwise implement a clearly labelled preview/demo, not a fake “sent” success.
- Add official safety guidance and 1930 information for reported financial cyber fraud.

**Gate 6 verification:**
- No alert can be sent without confirmation.
- Test cancel and confirm paths.
- If sending is mocked, the UI says “Preview only — not sent”.
- Verify help text and official contact information before release.

### Chunk 7 — End-to-end testing and hardening

Tasks:
- Test the complete user journey from Home to microphone session, transcript, warning, spoken guidance, and Stop.
- Test mobile viewport and target Android device/browser.
- Test noisy input, accents, code-mixing, misheard words, silence, network loss, and service failure.
- Add loading, empty, error, and retry states.
- Check logs for secrets or sensitive audio/transcript content.
- Fix high-priority defects.

**Gate 7 verification:**
- Provide a test table with Pass / Fail / Not tested.
- Attach or describe reproducible evidence for critical flows.
- List known limitations and unresolved bugs.
- Do not call the prototype production-ready merely because it builds.

### Chunk 8 — Public deployment and evaluation readiness

Tasks:
- Build and run the same repository version using Docker Compose on the team's host.
- Configure HTTPS, environment variables, health checks, restart behaviour, and logs.
- Verify Supabase connectivity from the deployed app.
- Test the public URL from a separate device/network.
- Add a small, clearly labelled demo mode if live speech services are unavailable during evaluation.
- Record the deployed Git commit hash and deployment date.

**Gate 8 verification:**
- Public HTTPS URL opens without team-only access.
- Main demo flow works from the public URL.
- Deployed commit matches the submitted repository commit.
- Docker Compose configuration is validated on the host.
- Restart/recovery is tested.
- Team confirms the host will remain active and reachable during evaluation.
- Report the URL, commit hash, test device/browser, and any limitations. Never invent or guess a public URL.

---

## 7. Handling noise, accents, code-mixing, and misheard speech

The prototype must fail safely.

| Situation | Required behaviour |
|---|---|
| Background noise | Use provider-supported noise handling or voice-activity detection where available. If confidence is low, ask the user to move closer or repeat. |
| Regional accent | Do not assume unfamiliar pronunciation is incorrect. Use a provider tested for the target language/accent; show the transcript so the user can correct it. |
| Hindi-English or Kannada-English mixing | Preserve mixed-language transcript where supported. If the meaning is uncertain, ask a short clarification rather than guessing. |
| Important word misheard | Confirm before escalating based on an uncertain word. Example: “Did the caller ask you to share an OTP?” |
| Silence | Show that no speech was detected and continue only while the user keeps the session active. |
| Microphone permission denied | Explain how to grant permission or use a sample-call scenario. Do not pretend to be listening. |
| Internet/provider failure | Show that live analysis is unavailable. Do not show a fabricated live risk result. |
| Unsupported language | State the limitation and offer a supported language or labelled sample scenario. |
| Low confidence | Use “Unable to assess” and explain why. Never convert uncertainty into a Low-risk or Safe result. |

---

## 8. Definition of done

The prototype is ready for evaluation only when:
- [ ] The app runs locally using Docker Compose.
- [ ] The repository contains the actual code used by the deployed prototype.
- [ ] The public HTTPS URL is reachable and remains hosted by the team.
- [ ] The Home, language selection, listening, transcript, risk explanation, and help flows work.
- [ ] Microphone use is explicit, visible, and stoppable.
- [ ] At least one real speech-to-text path is tested; simulated samples are labelled.
- [ ] Spoken output works for the tested language(s).
- [ ] Scam analysis returns structured, explainable results and handles uncertainty.
- [ ] Noise, accent, code-mixing, mishearing, and network failure have been tested or listed as not tested.
- [ ] Supabase secrets and RLS are handled safely if Supabase is used.
- [ ] No OTP, PIN, password, or banking credential is requested or stored.
- [ ] Trusted-contact messaging is either genuinely integrated with consent or clearly labelled preview-only.
- [ ] The deployed commit matches the submitted Git repository.
- [ ] Known limitations are documented honestly.
- [ ] Wispr Flow has been used in the development workflow; no false runtime integration claim is made.

---

## 9. Work division for two people

The two workstreams are designed to reduce file conflicts. Agree on API contracts before parallel work. If only one person is available, complete the workstreams sequentially.

### Person 1 — Frontend, voice experience, and user testing

**Owns:**
- React/TypeScript interface and responsive layouts.
- Home, language selection, listening session, transcript, risk explanation, Ask Kavach, Help/Safety screens.
- Browser microphone permission and visible session controls.
- Frontend speech playback and transcript presentation.
- Connection to the backend API/WebSocket contract.
- Mobile and Android browser testing.
- User-facing copy, accessibility, and demo flow.

**Checklist:**
- [ ] Inspect existing frontend before editing.
- [ ] Agree on API/event schema with Person 2.
- [ ] Build all agreed screens and states.
- [ ] Implement permission request, listening indicator, and Stop.
- [ ] Connect to real backend responses; do not hardcode final risk results.
- [ ] Add clearly labelled sample-call mode.
- [ ] Test language selection, mobile layout, and spoken output.
- [ ] Test microphone permission denial and network failure.
- [ ] Record screenshots or a short reproducible test walkthrough.
- [ ] Report files changed, commands run, results, and remaining issues.

### Person 2 — Backend, speech/AI services, Supabase, and deployment

**Owns:**
- FastAPI endpoints and real-time communication.
- Speech-to-text provider adapter and configuration.
- Scam analysis service, structured output validation, and safety rules.
- Text-to-speech integration support if a backend provider is required.
- Supabase schema, Auth if required, RLS, and server-side configuration.
- Dockerfiles, Docker Compose, environment configuration, health checks.
- Public host setup, HTTPS, deployment, logs, and recovery.
- Test scenarios and backend verification.

**Checklist:**
- [ ] Inspect existing backend and deployment files before editing.
- [ ] Agree on API/event schema with Person 1.
- [ ] Implement health endpoint and required API routes.
- [ ] Integrate a real speech-to-text provider behind an adapter.
- [ ] Implement scam signal detection and validated structured responses.
- [ ] Handle low confidence, malformed output, provider errors, and network loss.
- [ ] Configure Supabase safely and test RLS if used.
- [ ] Ensure secrets are environment-only and `.env.example` has placeholders.
- [ ] Make Docker Compose start all required app services.
- [ ] Deploy the same repository commit and test the public URL.
- [ ] Report provider/model, tested languages, test results, deployed commit, and limitations.

### Shared responsibilities

- Agree on the API contract before integration.
- Use the same Git repository and agreed branches; avoid editing the same files simultaneously.
- Review each other's changes before merging.
- Run the complete end-to-end flow after integration.
- Keep a simple record of real, mocked, and not-yet-implemented features.
- Use Wispr Flow to dictate development instructions, test cases, and handover notes where practical.
- Do not mark a feature complete based only on code generation; run the verification.

---

## 10. Required verification report after every chunk

At the end of each chunk, the coding agent must stop and produce this report:

```text
CHUNK:
STATUS: Complete / Blocked / Partially complete

WHAT I CHANGED:
- List files changed and what changed in each.

WHAT WORKS:
- List features actually run and verified.

WHAT IS MOCKED:
- Identify every mock, fixture, hardcoded result, or simulated integration.

WHAT IS NOT IMPLEMENTED:
- List remaining work and known limitations.

VERIFICATION:
- Commands run:
- Tests/checks:
- Pass:
- Fail:
- Not tested:

RISKS / DECISIONS NEEDED:
- List blockers or decisions required from the user.

NEXT CHUNK:
- State the next chunk and why it is next.

PERMISSION:
- Ask: "May I proceed with [next chunk name]?"
- Do not continue until the user explicitly approves.
```

If a chunk is blocked, ask only the most important question needed to unblock it. Do not quietly skip a failed gate.

---

## 11. First prompt to give the coding AI

After placing this file in the existing project folder, send the following prompt:

> Read `KAVACH_PROJECT_GUIDE.md` completely before doing anything. Treat it as the project's source of truth. First inspect the current repository, its files, Git status, existing stack, current implementation, and available tests. Do not edit, delete, scaffold, install, or deploy anything yet. Compare the repository with the guide and report what is already implemented, what is incomplete, what is mocked, and what is missing. Identify any conflicts or technical blockers. Then ask me exactly: **“Which workstream should I implement: 1 — Frontend and voice experience, or 2 — Backend, AI, Supabase, and deployment?”** Wait for my answer. After I choose, implement only the first incomplete chunk assigned to that workstream. Run its verification, provide the full verification report from Section 10, and stop. Ask for explicit permission before starting the next chunk. Never continue automatically. Never claim a mocked, simulated, or untested feature is real or complete.

---

## 12. Handover rules for any future developer

A new developer or AI agent must:
1. Read this guide and inspect the current repository before changing anything.
2. Read the latest verification report and Git history to understand completed work.
3. Confirm the current deployed commit and whether the public URL is active.
4. Preserve working features and existing architecture unless a change is justified.
5. Ask before changing major technology, database schema, provider, or deployment approach.
6. Keep `.env` and credentials private; use `.env.example` for variable names only.
7. Update this file only when the project requirements or agreed architecture genuinely change. Do not create a second competing project guide.
8. At each major step, verify, report, and request permission before continuing.

**Final principle:** A small, genuinely working, publicly reachable voice-first prototype is better than a large interface full of simulated features. Be honest about what works, make the voice interaction central, and verify every major step.

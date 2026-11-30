import base64

from fastapi.testclient import TestClient

from app.main import create_app


def _client() -> TestClient:
    return TestClient(create_app())


def test_session_lifecycle_and_alert_preview_only():
    with _client() as client:
        created = client.post("/api/v1/sessions", json={"language": "hi-IN"})
        assert created.status_code == 201
        session_id = created.json()["session_id"]

        analyzed = client.post(
            "/api/v1/analyze",
            json={
                "session_id": session_id,
                "language": "hi-IN",
                "text": "Police department se bol raha hoon, turant OTP batao.",
            },
        )
        assert analyzed.status_code == 200
        body = analyzed.json()
        assert body["risk_level"] == "high"
        assert any(s["type"] == "otp_request" for s in body["signals"])

        preview = client.post(
            f"/api/v1/sessions/{session_id}/alert/preview",
            json={"contact_name": "Asha", "channel": "sms"},
        )
        assert preview.status_code == 200
        preview_data = preview.json()
        assert preview_data["to"] == "Asha"
        assert preview_data["send_supported"] is False

        confirm = client.post(
            f"/api/v1/sessions/{session_id}/alert/confirm",
            json={
                "contact_name": "Asha",
                "channel": "sms",
                "body": preview_data["body"],
            },
        )
        assert confirm.status_code == 200
        assert confirm.json() == {"sent": False, "reason": "preview_only"}

        stopped = client.delete(f"/api/v1/sessions/{session_id}")
        assert stopped.status_code == 200
        assert stopped.json()["summary"]["risk_level"] == "high"
        assert stopped.json()["summary"]["signal_count"] >= 1


def test_analyze_scam_and_benign_scenarios():
    cases = [
        (
            "Do not disconnect. Share the OTP to verify your account.",
            "en-IN",
            "high",
            {"otp_request", "secrecy"},
        ),
        (
            "Install AnyDesk right now so our team can fix your KYC.",
            "en-IN",
            "high",
            {"remote_access"},
        ),
        (
            "Please approve the UPI collect request of 500 rupees verification fee.",
            "en-IN",
            "high",
            {"money_transfer"},
        ),
        (
            "I am calling from CBI officer desk about an arrest warrant.",
            "en-IN",
            "high",
            {"impersonation", "threat"},
        ),
        (
            "Keep this secret and do not tell anyone in your family.",
            "en-IN",
            "medium",
            {"secrecy"},
        ),
        (
            "Hello, your passbook is ready for pickup at the branch tomorrow morning.",
            "en-IN",
            "low",
            set(),
        ),
        (
            "My bank told me never to share my OTP with anyone on a call.",
            "en-IN",
            "low",
            set(),
        ),
    ]

    with _client() as client:
        for text, lang, expected_risk, expected_types in cases:
            res = client.post("/api/v1/analyze", json={"text": text, "language": lang})
            assert res.status_code == 200
            data = res.json()
            assert data["risk_level"] == expected_risk, f"Failed for: {text}"
            found_types = {s["type"] for s in data["signals"]}
            assert expected_types.issubset(found_types), f"Missing signals for: {text}"
            for sig in data["signals"]:
                assert sig["evidence"] in text
            if expected_risk == "low":
                assert "does not mean safe" in data["recommended_action"].lower()


def test_analyze_uncertainty_guards():
    with _client() as client:
        empty_res = client.post("/api/v1/analyze", json={"text": "   ", "language": "en-IN"}).json()
        assert empty_res["risk_level"] == "unable_to_assess"
        assert empty_res["diagnostics"]["uncertainty_reason"] == "empty_transcript"

        short_res = client.post("/api/v1/analyze", json={"text": "hi", "language": "en-IN"}).json()
        assert short_res["risk_level"] == "unable_to_assess"
        assert short_res["diagnostics"]["uncertainty_reason"] == "insufficient_audio"

        low_conf = client.post(
            "/api/v1/analyze",
            json={"text": "Share the OTP now", "language": "en-IN", "confidence": 0.25},
        ).json()
        assert low_conf["risk_level"] == "unable_to_assess"
        assert low_conf["diagnostics"]["uncertainty_reason"] == "low_transcription_confidence"

        unsupported = client.post(
            "/api/v1/analyze",
            json={"text": "Hello caller", "language": "ta-IN"},
        ).json()
        assert unsupported["risk_level"] == "unable_to_assess"
        assert unsupported["diagnostics"]["uncertainty_reason"] == "unsupported_language"


def test_validate_llm_rejects_fabricated_evidence():
    from app.services.analysis import _validate_llm_payload

    bad_payload = {
        "risk_level": "high",
        "confidence": 0.9,
        "signals": [
            {
                "type": "otp_request",
                "evidence": "give me your secret code",
                "explanation": "Fabricated quote not in transcript.",
            }
        ],
        "recommended_action": "Stop the call.",
        "needs_confirmation": False,
    }
    assert _validate_llm_payload(bad_payload, "Hello, how are you today?", "en-IN") is None


def test_sarvam_stt_provider_selects_and_parses(monkeypatch):
    import asyncio
    import httpx
    from app.config import Settings
    from app.services.stt import SarvamSTTProvider, get_stt_provider

    settings = Settings(stt_provider="sarvam", stt_api_key="test-key", stt_model="")
    provider = get_stt_provider(settings)
    assert isinstance(provider, SarvamSTTProvider)

    captured = {}

    async def fake_post(self, url, **kwargs):
        captured["url"] = url
        captured["headers"] = kwargs.get("headers")
        captured["data"] = kwargs.get("data")
        return httpx.Response(200, json={"transcript": "Share the OTP", "language_code": "en-IN"})

    monkeypatch.setattr(httpx.AsyncClient, "post", fake_post)
    chunk = asyncio.run(provider.transcribe(b"RIFF0000WAVE", "audio/wav", "en-IN"))
    assert captured["url"] == "https://api.sarvam.ai/speech-to-text"
    assert captured["headers"]["api-subscription-key"] == "test-key"
    assert captured["data"]["model"] == "saaras:v4"
    assert captured["data"]["mode"] == "transcribe"
    assert chunk.text == "Share the OTP"


def test_ask_and_scenarios_and_supabase_unavailable(monkeypatch):
    monkeypatch.delenv("SUPABASE_URL", raising=False)
    monkeypatch.delenv("SUPABASE_ANON_KEY", raising=False)

    with _client() as client:
        scenarios = client.get("/api/v1/scenarios")
        assert scenarios.status_code == 200
        items = scenarios.json()["scenarios"]
        assert len(items) >= 4
        assert all(item["synthetic"] is True for item in items)

        for lang in ("en-IN", "hi-IN", "kn-IN"):
            ask_res = client.post(
                "/api/v1/ask",
                json={
                    "question": "Why are they asking for my OTP?",
                    "language": lang,
                    "context": [{"type": "otp_request", "evidence": "Share the OTP"}],
                },
            )
            assert ask_res.status_code == 200
            data = ask_res.json()
            assert data["language"] == lang
            assert data["answer"] == data["spoken_text"]
            assert data["audio_url"] is None

        supa_res = client.get("/api/v1/summaries", headers={"Authorization": "Bearer dummy-jwt"})
        assert supa_res.status_code == 503


def test_websocket_text_turn_ask_oversized_and_stop():
    with _client() as client:
        session_id = client.post("/api/v1/sessions", json={"language": "en-IN"}).json()["session_id"]

        with client.websocket_connect(f"/ws/session?language=en-IN&session_id={session_id}") as ws:
            started = ws.receive_json()
            assert started["type"] == "session_started"
            assert started["session_id"] == session_id

            status_listening = ws.receive_json()
            assert status_listening["type"] == "status"
            assert status_listening["state"] == "listening"

            ws.send_json({"type": "text_turn", "text": "Share the OTP immediately", "is_final": True})
            transcript = ws.receive_json()
            assert transcript["type"] == "transcript"
            assert transcript["is_final"] is True

            processing = ws.receive_json()
            assert processing == {"type": "status", "state": "processing", "detail": None}

            analysis = ws.receive_json()
            assert analysis["type"] == "analysis"
            assert analysis["result"]["risk_level"] == "high"

            back_listening = ws.receive_json()
            assert back_listening == {"type": "status", "state": "listening", "detail": None}

            oversized = base64.b64encode(b"x" * (256 * 1024 + 1)).decode("ascii")
            ws.send_json(
                {
                    "type": "audio_chunk",
                    "seq": 1,
                    "mime": "audio/wav",
                    "data_b64": oversized,
                }
            )
            err = ws.receive_json()
            assert err["type"] == "error"
            assert err["code"] == "oversized_audio"

            small_audio = base64.b64encode(b"RIFF0000WAVE").decode("ascii")
            ws.send_json(
                {
                    "type": "audio_chunk",
                    "seq": 2,
                    "mime": "audio/wav",
                    "data_b64": small_audio,
                }
            )
            stt_err = ws.receive_json()
            assert stt_err["type"] == "error"
            assert stt_err["code"] == "stt_unavailable"

            ws.send_json(
                {
                    "type": "ask",
                    "request_id": "req-1",
                    "question": "They asked for OTP, what should I do?",
                    "language": "en-IN",
                }
            )
            answer = ws.receive_json()
            assert answer["type"] == "answer"
            assert answer["request_id"] == "req-1"
            assert "1930" in answer["answer"] or "official" in answer["answer"].lower()

            ws.send_json({"type": "stop"})
            stopped = ws.receive_json()
            assert stopped == {"type": "status", "state": "stopped", "detail": None}

import base64
import binascii
from uuid import uuid4

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.config import get_settings
from app.schemas import SUPPORTED_LANGUAGES, AskContextItem
from app.services.analysis import analyze_transcript
from app.services.qa import answer_question
from app.services.session_store import SessionState, session_store
from app.services.stt import ALLOWED_AUDIO_MIMES, STTError, get_stt_provider

ws_router = APIRouter()


async def _send_error(websocket: WebSocket, code: str, message: str, retryable: bool = False) -> None:
    await websocket.send_json(
        {
            "type": "error",
            "code": code,
            "message": message,
            "retryable": retryable,
        }
    )


async def _process_transcript(
    websocket: WebSocket,
    session: SessionState,
    text: str,
    is_final: bool,
    confidence: float,
) -> None:
    segment_id = str(uuid4())
    await websocket.send_json(
        {
            "type": "transcript",
            "segment_id": segment_id,
            "text": text,
            "is_final": is_final,
            "confidence": confidence,
        }
    )
    if not is_final:
        return

    await websocket.send_json({"type": "status", "state": "processing", "detail": None})
    result = await analyze_transcript(
        text=text,
        language=session.language,
        settings=get_settings(),
        stt_confidence=confidence,
    )
    session.record_analysis(result)
    await websocket.send_json(
        {
            "type": "analysis",
            "segment_id": segment_id,
            "result": result.model_dump(),
        }
    )
    await websocket.send_json({"type": "status", "state": "listening", "detail": None})


@ws_router.websocket("/ws/session")
async def session_socket(
    websocket: WebSocket,
    language: str = "en-IN",
    session_id: str | None = None,
) -> None:
    await websocket.accept()

    if language not in SUPPORTED_LANGUAGES:
        await _send_error(websocket, "unsupported_language", "Unsupported language selected.")
        await websocket.close(code=1008)
        return

    session = session_store.get(session_id) if session_id else None
    if session is None:
        await _send_error(websocket, "internal_error", "Valid active session_id is required.")
        await websocket.close(code=1008)
        return

    settings = get_settings()
    stt_provider = get_stt_provider(settings)

    await websocket.send_json(
        {
            "type": "session_started",
            "session_id": session.session_id,
            "language": session.language,
        }
    )
    await websocket.send_json({"type": "status", "state": "listening", "detail": None})

    try:
        while True:
            frame = await websocket.receive_json()
            if not isinstance(frame, dict):
                await _send_error(websocket, "internal_error", "Malformed WebSocket frame.")
                continue

            frame_type = frame.get("type")

            if frame_type == "stop":
                session_store.stop(session.session_id)
                await websocket.send_json({"type": "status", "state": "stopped", "detail": None})
                await websocket.close(code=1000)
                return

            if frame_type == "text_turn":
                text = str(frame.get("text", "")).strip()
                is_final = bool(frame.get("is_final", True))
                raw_conf = frame.get("confidence", 0.9)
                try:
                    confidence = max(0.0, min(1.0, float(raw_conf)))
                except (TypeError, ValueError):
                    confidence = 0.9
                await _process_transcript(websocket, session, text, is_final, confidence)
                continue

            if frame_type == "audio_chunk":
                mime = str(frame.get("mime", ""))
                data_b64 = str(frame.get("data_b64", ""))
                if mime not in ALLOWED_AUDIO_MIMES:
                    await _send_error(websocket, "bad_audio", "Unsupported audio MIME type.")
                    continue
                try:
                    audio_bytes = base64.b64decode(data_b64, validate=True)
                except (binascii.Error, ValueError):
                    await _send_error(websocket, "bad_audio", "Invalid base64 audio payload.")
                    continue
                if len(audio_bytes) > settings.max_audio_chunk_bytes:
                    await _send_error(websocket, "oversized_audio", "Audio frame exceeds 256 KB limit.")
                    continue
                try:
                    chunk = await stt_provider.transcribe(audio_bytes, mime, session.language)
                except STTError as exc:
                    await _send_error(websocket, exc.code, exc.message, retryable=exc.retryable)
                    continue
                if chunk.text:
                    await _process_transcript(websocket, session, chunk.text, chunk.is_final, chunk.confidence)
                continue

            if frame_type == "ask":
                question = str(frame.get("question", "")).strip()
                req_id = str(frame.get("request_id") or uuid4())
                ask_lang = str(frame.get("language") or session.language)
                if not question:
                    await _send_error(websocket, "internal_error", "Question cannot be empty.")
                    continue
                context = [AskContextItem(type=s.type, evidence=s.evidence) for s in session.signals]
                reply = await answer_question(question, ask_lang, context, settings)
                await websocket.send_json(
                    {
                        "type": "answer",
                        "request_id": req_id,
                        "answer": reply.answer,
                        "spoken_text": reply.spoken_text,
                        "language": reply.language,
                    }
                )
                continue

            await _send_error(websocket, "internal_error", f"Unknown frame type: {frame_type}")
    except WebSocketDisconnect:
        session_store.stop(session.session_id)

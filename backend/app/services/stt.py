from dataclasses import dataclass
from typing import Protocol

import httpx

from app.config import Settings

ALLOWED_AUDIO_MIMES = frozenset({"audio/webm;codecs=opus", "audio/wav"})


class STTError(Exception):
    def __init__(self, code: str, message: str, retryable: bool = False) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.retryable = retryable


@dataclass(frozen=True)
class TranscriptChunk:
    text: str
    confidence: float
    is_final: bool = True


class STTProvider(Protocol):
    async def transcribe(self, audio_bytes: bytes, mime: str, language: str) -> TranscriptChunk: ...


async def _post_audio_multipart(
    endpoint: str,
    headers: dict[str, str],
    data: dict[str, str],
    audio_bytes: bytes,
    mime: str,
    timeout: float,
) -> dict[str, object]:
    ext = "wav" if "wav" in mime else "webm"
    files = {"file": (f"chunk.{ext}", audio_bytes, mime.split(";")[0])}
    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(endpoint, data=data, files=files, headers=headers)
    except httpx.TimeoutException as exc:
        raise STTError("stt_unavailable", "Speech recognition timed out.", retryable=True) from exc
    except httpx.HTTPError as exc:
        raise STTError("stt_unavailable", "Speech recognition request failed.", retryable=True) from exc

    if response.status_code == 429:
        raise STTError("rate_limited", "Speech recognition rate limit reached.", retryable=True)
    if response.status_code >= 400:
        raise STTError("stt_unavailable", f"Speech provider returned HTTP {response.status_code}.", retryable=False)

    payload = response.json()
    return payload if isinstance(payload, dict) else {}


class UnavailableSTTProvider:
    async def transcribe(self, audio_bytes: bytes, mime: str, language: str) -> TranscriptChunk:
        raise STTError(
            "stt_unavailable",
            "No backend speech-to-text provider is configured. Use browser speech input or sample scenarios.",
            retryable=False,
        )


class OpenAICompatibleSTTProvider:
    def __init__(self, base_url: str, api_key: str, model: str, timeout: float) -> None:
        self._endpoint = f"{base_url.rstrip('/')}/audio/transcriptions"
        self._api_key = api_key
        self._model = model
        self._timeout = timeout

    async def transcribe(self, audio_bytes: bytes, mime: str, language: str) -> TranscriptChunk:
        payload = await _post_audio_multipart(
            endpoint=self._endpoint,
            headers={"Authorization": f"Bearer {self._api_key}"},
            data={"model": self._model, "language": language.split("-")[0], "response_format": "verbose_json"},
            audio_bytes=audio_bytes,
            mime=mime,
            timeout=self._timeout,
        )
        text = str(payload.get("text", "")).strip()
        segments = payload.get("segments") or []
        confidence = 0.85
        if isinstance(segments, list) and segments:
            avg_logprob = segments[0].get("avg_logprob")
            if isinstance(avg_logprob, (int, float)):
                confidence = max(0.0, min(1.0, round(1.0 + float(avg_logprob) / 2.0, 2)))
        return TranscriptChunk(text=text, confidence=confidence, is_final=True)


class SarvamSTTProvider:
    def __init__(self, api_key: str, model: str, timeout: float) -> None:
        self._endpoint = "https://api.sarvam.ai/speech-to-text"
        self._api_key = api_key
        self._model = model
        self._timeout = timeout

    async def transcribe(self, audio_bytes: bytes, mime: str, language: str) -> TranscriptChunk:
        data = {
            "model": self._model,
            "language_code": language,
        }
        if self._model.startswith("saaras:v3") or self._model.startswith("saaras:v4"):
            data["mode"] = "transcribe"
        payload = await _post_audio_multipart(
            endpoint=self._endpoint,
            headers={"api-subscription-key": self._api_key},
            data=data,
            audio_bytes=audio_bytes,
            mime=mime,
            timeout=self._timeout,
        )
        text = str(payload.get("transcript", "")).strip()
        return TranscriptChunk(text=text, confidence=0.85 if text else 0.0, is_final=True)


def get_stt_provider(settings: Settings) -> STTProvider:
    if not settings.stt_configured or not settings.stt_api_key:
        return UnavailableSTTProvider()
    provider = settings.stt_provider.strip().lower()
    if provider == "sarvam":
        return SarvamSTTProvider(
            api_key=settings.stt_api_key,
            model=settings.stt_model or "saaras:v4",
            timeout=settings.stt_timeout_seconds,
        )
    return OpenAICompatibleSTTProvider(
        base_url=settings.stt_base_url,
        api_key=settings.stt_api_key,
        model=settings.stt_model or "whisper-1",
        timeout=settings.stt_timeout_seconds,
    )

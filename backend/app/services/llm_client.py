import asyncio

import httpx

from app.config import Settings


class LLMRateLimitError(Exception):
    pass


async def chat_completion(
    settings: Settings,
    messages: list[dict[str, str]],
    *,
    temperature: float = 0.1,
    json_mode: bool = False,
) -> str | None:
    if not settings.llm_base_url or not settings.llm_api_key or not settings.llm_model:
        return None

    payload: dict[str, object] = {
        "model": settings.llm_model,
        "temperature": temperature,
        "messages": messages,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}
    if settings.llm_reasoning_effort:
        payload["reasoning_effort"] = settings.llm_reasoning_effort

    headers = {"Authorization": f"Bearer {settings.llm_api_key}"}
    endpoint = f"{settings.llm_base_url.rstrip('/')}/chat/completions"

    for attempt in range(2):
        try:
            async with httpx.AsyncClient(timeout=settings.llm_timeout_seconds) as client:
                response = await client.post(endpoint, json=payload, headers=headers)
            if response.status_code in (429, 503):
                if attempt == 0:
                    await asyncio.sleep(0.5)
                    continue
                raise LLMRateLimitError(f"HTTP {response.status_code}")
            if response.status_code >= 400:
                return None
            content = response.json()["choices"][0]["message"]["content"]
            text = str(content).strip()
            return text or None
        except LLMRateLimitError:
            raise
        except Exception:
            if attempt == 0:
                await asyncio.sleep(0.3)
                continue
            return None
    return None

import httpx

from app.config import Settings


class SupabaseUnavailableError(Exception):
    pass


def _headers(settings: Settings, bearer_token: str) -> dict[str, str]:
    if not settings.supabase_configured or not settings.supabase_anon_key:
        raise SupabaseUnavailableError("Supabase credentials are not configured.")
    return {
        "apikey": settings.supabase_anon_key,
        "Authorization": f"Bearer {bearer_token}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }


async def upsert_preferences(
    settings: Settings,
    bearer_token: str,
    payload: dict[str, object],
) -> dict[str, object]:
    headers = _headers(settings, bearer_token)
    headers["Prefer"] = "resolution=merge-duplicates,return=representation"
    url = f"{settings.supabase_url.rstrip('/')}/rest/v1/user_preferences"  # type: ignore[union-attr]
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(url, json=payload, headers=headers)
    response.raise_for_status()
    rows = response.json()
    return rows[0] if isinstance(rows, list) and rows else payload


async def save_summary(
    settings: Settings,
    bearer_token: str,
    payload: dict[str, object],
) -> dict[str, object]:
    headers = _headers(settings, bearer_token)
    url = f"{settings.supabase_url.rstrip('/')}/rest/v1/saved_summaries"  # type: ignore[union-attr]
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(url, json=payload, headers=headers)
    response.raise_for_status()
    rows = response.json()
    return rows[0] if isinstance(rows, list) and rows else payload


async def list_summaries(settings: Settings, bearer_token: str) -> list[dict[str, object]]:
    headers = _headers(settings, bearer_token)
    url = f"{settings.supabase_url.rstrip('/')}/rest/v1/saved_summaries?order=created_at.desc&limit=20"  # type: ignore[union-attr]
    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.get(url, headers=headers)
    response.raise_for_status()
    data = response.json()
    return data if isinstance(data, list) else []

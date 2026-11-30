import httpx

from app.config import Settings
from app.schemas import AlertConfirmResponse, AlertPreviewResponse
from app.services.session_store import SessionState


def build_alert_preview(
    session: SessionState,
    contact_name: str,
    channel: str,
    settings: Settings,
) -> AlertPreviewResponse:
    summary = session.to_summary()
    signal_list = ", ".join(sorted({s.type.replace("_", " ") for s in session.signals})) or "suspicious call activity"
    body = (
        f"Kavach safety notice for {contact_name}: I may be on a suspicious phone call "
        f"(assessed risk: {summary.risk_level}; detected: {signal_list}). "
        "Please call me back on my regular number to check on me."
    )
    return AlertPreviewResponse(
        to=contact_name.strip(),
        channel=channel,  # type: ignore[arg-type]
        body=body,
        send_supported=settings.alert_configured,
    )


async def confirm_alert_send(
    contact_name: str,
    channel: str,
    body: str,
    settings: Settings,
) -> AlertConfirmResponse:
    if not settings.alert_configured or not settings.alert_webhook_url:
        return AlertConfirmResponse(sent=False, reason="preview_only")

    headers = {"Content-Type": "application/json"}
    if settings.alert_webhook_token:
        headers["Authorization"] = f"Bearer {settings.alert_webhook_token}"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                settings.alert_webhook_url,
                json={"to": contact_name, "channel": channel, "body": body},
                headers=headers,
            )
        if 200 <= response.status_code < 300:
            return AlertConfirmResponse(sent=True, reason="dispatched")
        return AlertConfirmResponse(sent=False, reason=f"provider_error_{response.status_code}")
    except Exception:
        return AlertConfirmResponse(sent=False, reason="provider_unreachable")

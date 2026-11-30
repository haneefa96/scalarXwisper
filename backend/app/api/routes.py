from fastapi import APIRouter, Header, HTTPException, status

from app.config import get_settings
from app.schemas import (
    SUPPORTED_LANGUAGES,
    AlertConfirmRequest,
    AlertConfirmResponse,
    AlertPreviewRequest,
    AlertPreviewResponse,
    AnalysisResult,
    AnalyzeRequest,
    AskRequest,
    AskResponse,
    PreferencePayload,
    ScenariosResponse,
    SessionCreateRequest,
    SessionCreateResponse,
    SessionStopResponse,
    SummarySaveRequest,
)
from app.services.alerts import build_alert_preview, confirm_alert_send
from app.services.analysis import analyze_transcript
from app.services.qa import answer_question
from app.services.scenarios import SYNTHETIC_SCENARIOS
from app.services.session_store import session_store
from app.services.supabase_client import (
    SupabaseUnavailableError,
    list_summaries,
    save_summary,
    upsert_preferences,
)

router = APIRouter()


def _require_bearer_token(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token.",
        )
    token = authorization[7:].strip()
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Empty bearer token.",
        )
    return token


@router.post("/sessions", response_model=SessionCreateResponse, status_code=status.HTTP_201_CREATED)
def create_session(payload: SessionCreateRequest) -> SessionCreateResponse:
    if payload.language not in SUPPORTED_LANGUAGES:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"code": "unsupported_language", "message": "Supported languages: en-IN, hi-IN, kn-IN."},
        )
    session = session_store.create(payload.language)
    return SessionCreateResponse(
        session_id=session.session_id,
        language=session.language,
        started_at=session.started_at,
    )


@router.delete("/sessions/{session_id}", response_model=SessionStopResponse)
def stop_session(session_id: str) -> SessionStopResponse:
    session = session_store.stop(session_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
    return SessionStopResponse(
        session_id=session.session_id,
        stopped_at=session.stopped_at or session.started_at,
        summary=session.to_summary(),
    )


@router.post("/analyze", response_model=AnalysisResult)
async def analyze(payload: AnalyzeRequest) -> AnalysisResult:
    settings = get_settings()
    result = await analyze_transcript(
        text=payload.text,
        language=payload.language,
        settings=settings,
        stt_confidence=payload.confidence,
    )
    if payload.session_id:
        session = session_store.get(payload.session_id)
        if session is not None:
            session.record_analysis(result)
    return result


@router.post("/ask", response_model=AskResponse)
async def ask(payload: AskRequest) -> AskResponse:
    settings = get_settings()
    return await answer_question(
        question=payload.question,
        language=payload.language,
        context=payload.context,
        settings=settings,
    )


@router.get("/scenarios", response_model=ScenariosResponse)
def get_scenarios() -> ScenariosResponse:
    return ScenariosResponse(scenarios=SYNTHETIC_SCENARIOS)


@router.post("/sessions/{session_id}/alert/preview", response_model=AlertPreviewResponse)
def preview_alert(session_id: str, payload: AlertPreviewRequest) -> AlertPreviewResponse:
    session = session_store.get(session_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
    return build_alert_preview(session, payload.contact_name, payload.channel, get_settings())


@router.post("/sessions/{session_id}/alert/confirm", response_model=AlertConfirmResponse)
async def confirm_alert(session_id: str, payload: AlertConfirmRequest) -> AlertConfirmResponse:
    session = session_store.get(session_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
    return await confirm_alert_send(payload.contact_name, payload.channel, payload.body, get_settings())


@router.put("/preferences")
async def save_preferences(
    payload: PreferencePayload,
    authorization: str | None = Header(default=None),
) -> dict[str, object]:
    if payload.preferred_language not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Unsupported language.")
    token = _require_bearer_token(authorization)
    try:
        return await upsert_preferences(get_settings(), token, payload.model_dump())
    except SupabaseUnavailableError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc


@router.post("/summaries")
async def create_summary(
    payload: SummarySaveRequest,
    authorization: str | None = Header(default=None),
) -> dict[str, object]:
    token = _require_bearer_token(authorization)
    try:
        return await save_summary(get_settings(), token, payload.model_dump())
    except SupabaseUnavailableError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc


@router.get("/summaries")
async def get_summaries(authorization: str | None = Header(default=None)) -> list[dict[str, object]]:
    token = _require_bearer_token(authorization)
    try:
        return await list_summaries(get_settings(), token)
    except SupabaseUnavailableError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc

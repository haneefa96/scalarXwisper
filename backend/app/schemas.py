from typing import Literal

from pydantic import BaseModel, Field

SUPPORTED_LANGUAGES: tuple[str, ...] = ("en-IN", "hi-IN", "kn-IN")

RiskLevel = Literal["low", "medium", "high", "unable_to_assess"]
SignalType = Literal[
    "otp_request",
    "money_transfer",
    "remote_access",
    "threat",
    "impersonation",
    "secrecy",
]
UncertaintyReason = Literal[
    "low_transcription_confidence",
    "insufficient_audio",
    "unsupported_language",
    "analysis_failed",
    "empty_transcript",
]


class AnalysisSignal(BaseModel):
    type: SignalType
    evidence: str = Field(min_length=1)
    explanation: str = Field(min_length=1)


class AnalysisDiagnostics(BaseModel):
    uncertainty_reason: UncertaintyReason | None = None


class AnalysisResult(BaseModel):
    risk_level: RiskLevel
    confidence: float = Field(ge=0.0, le=1.0)
    signals: list[AnalysisSignal] = Field(default_factory=list)
    recommended_action: str = Field(min_length=1)
    needs_confirmation: bool = False
    language: str
    diagnostics: AnalysisDiagnostics = Field(default_factory=AnalysisDiagnostics)


class SessionCreateRequest(BaseModel):
    language: str = "en-IN"


class SessionCreateResponse(BaseModel):
    session_id: str
    language: str
    started_at: str


class SessionSummary(BaseModel):
    risk_level: RiskLevel
    signal_count: int


class SessionStopResponse(BaseModel):
    session_id: str
    stopped_at: str
    summary: SessionSummary


class AnalyzeRequest(BaseModel):
    text: str = ""
    language: str = "en-IN"
    session_id: str | None = None
    confidence: float | None = Field(default=None, ge=0.0, le=1.0)


class AskContextItem(BaseModel):
    type: SignalType
    evidence: str = ""


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=600)
    language: str = "en-IN"
    context: list[AskContextItem] = Field(default_factory=list)


class AskResponse(BaseModel):
    answer: str
    spoken_text: str
    language: str
    audio_url: str | None = None


class ScenarioTurn(BaseModel):
    speaker: Literal["caller", "user"]
    text: str


class ScenarioItem(BaseModel):
    id: str
    title: str
    language: str
    synthetic: bool = True
    turns: list[ScenarioTurn]


class ScenariosResponse(BaseModel):
    scenarios: list[ScenarioItem]


class AlertPreviewRequest(BaseModel):
    contact_name: str = Field(min_length=1, max_length=80)
    channel: Literal["sms", "whatsapp"] = "sms"


class AlertPreviewResponse(BaseModel):
    to: str
    channel: Literal["sms", "whatsapp"]
    body: str
    send_supported: bool


class AlertConfirmRequest(BaseModel):
    contact_name: str = Field(min_length=1, max_length=80)
    channel: Literal["sms", "whatsapp"] = "sms"
    body: str = Field(min_length=1, max_length=500)


class AlertConfirmResponse(BaseModel):
    sent: bool
    reason: str


class PreferencePayload(BaseModel):
    preferred_language: str = "en-IN"
    trusted_contact_name: str = ""
    trusted_contact_channel: Literal["sms", "whatsapp"] = "sms"


class SummarySaveRequest(BaseModel):
    session_id: str
    language: str
    risk_level: RiskLevel
    signal_types: list[SignalType] = Field(default_factory=list)
    note: str = Field(default="", max_length=300)

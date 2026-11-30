import json
import re
from dataclasses import dataclass

from app.config import Settings
from app.schemas import (
    SUPPORTED_LANGUAGES,
    AnalysisDiagnostics,
    AnalysisResult,
    AnalysisSignal,
    RiskLevel,
    SignalType,
    UncertaintyReason,
)
from app.services.i18n import (
    RECOMMENDED_ACTIONS,
    SIGNAL_EXPLANATIONS,
    pick_lang,
)
from app.services.llm_client import LLMRateLimitError, chat_completion

LOW_STT_CONFIDENCE_THRESHOLD = 0.45
CONFIRMATION_CONFIDENCE_THRESHOLD = 0.72

_DEFENSIVE_PATTERNS = re.compile(
    r"\b(?:never(?:\s+to)?\s+share|do\s+not\s+share|don't\s+share|won't\s+share|not\s+sharing|"
    r"mat\s+batao|mat\s+dena|nahi\s+dunga|nahi\s+dungi|kodabedi|share\s+madabedi)\b",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class SignalRule:
    signal_type: SignalType
    pattern: re.Pattern[str]
    weight: float
    high_severity: bool


_SIGNAL_RULES: tuple[SignalRule, ...] = (
    SignalRule(
        signal_type="otp_request",
        pattern=re.compile(
            r"(?:share|send|tell|give|read|enter|verify|batao|bhejo|do|dena|bolo|heli|kodi)[^.!?\n]{0,40}"
            r"\b(?:otp|one[\s-]*time\s*password|pin|cvv|mpin|upi\s*pin|password|passcode)\b"
            r"|\b(?:otp|pin|cvv|mpin|upi\s*pin|password)\b[^.!?\n]{0,40}"
            r"(?:batao|bhejo|share|verify|required|needed|chahiye|boli|heli|kodi|beku)",
            re.IGNORECASE,
        ),
        weight=0.92,
        high_severity=True,
    ),
    SignalRule(
        signal_type="remote_access",
        pattern=re.compile(
            r"(?:install|download|open|use|share)[^.!?\n]{0,40}"
            r"\b(?:anydesk|teamviewer|quicksupport|rustdesk|ultraviewer|screen\s*shar(?:e|ing)|remote\s*access|apk)\b"
            r"|\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*shar(?:e|ing)|remote\s*access)\b",
            re.IGNORECASE,
        ),
        weight=0.9,
        high_severity=True,
    ),
    SignalRule(
        signal_type="money_transfer",
        pattern=re.compile(
            r"(?:transfer|pay|send|deposit|approve|scan|bhejo|transfer\s*karo|kaluhisi|madi)[^.!?\n]{0,45}"
            r"(?:\b(?:money|amount|rupees|rs\.?|inr|fee|fine|penalty|deposit|upi|collect\s*request|qr\s*code|payment|paise|hana)\b|₹\s*\d+)"
            r"|\b(?:verification\s*fee|processing\s*fee|refundable\s*deposit|upi\s*(?:pin|collect|request))\b",
            re.IGNORECASE,
        ),
        weight=0.88,
        high_severity=True,
    ),
    SignalRule(
        signal_type="threat",
        pattern=re.compile(
            r"\b(?:arrest(?:ed)?|warrant|digital\s*arrest|freeze|frozen|block(?:ed)?|suspend(?:ed)?|"
            r"legal\s*action|case\s*registered|fir|jail|penalty|disconnect(?:ed)?|seize(?:d)?|"
            r"giraftar|band\s*ho\s*jayega|case\s*darj|kanooni\s*karwai|bandh\s*aagutte|case\s*hakuttare)\b",
            re.IGNORECASE,
        ),
        weight=0.78,
        high_severity=False,
    ),
    SignalRule(
        signal_type="impersonation",
        pattern=re.compile(
            r"(?:calling\s+from|this\s+is|speaking\s+from|from\s+the|bol\s+raha\s+hoon|se\s+bol|"
            r"indha\s+call|kacheriyinda)[^.!?\n]{0,40}"
            r"\b(?:police|cbi|cyber\s*crime|ncb|customs|trai|rbi|income\s*tax|bank|sbi|hdfc|icici|"
            r"axis|courier|fedex|dhl|bluedart|electricity|bescom|government|kyc\s*department|officer)\b"
            r"|\b(?:police\s*department|cyber\s*cell|cbi\s*officer|customs\s*officer|bank\s*manager|rbi\s*official)\b",
            re.IGNORECASE,
        ),
        weight=0.74,
        high_severity=False,
    ),
    SignalRule(
        signal_type="secrecy",
        pattern=re.compile(
            r"\b(?:do\s*not\s*disconnect|don't\s*disconnect|do\s*not\s*cut|don't\s*hang\s*up|"
            r"stay\s*on\s*(?:the\s*)?line|do\s*not\s*tell|don't\s*tell|keep\s*(?:this\s*)?secret|"
            r"nobody\s*should\s*know|call\s*mat\s*kaato|kisi\s*ko\s*mat\s*batana|family\s*ko\s*mat|"
            r"gupt\s*rakho|call\s*cut\s*madabedi|yarigu\s*helabedi)\b",
            re.IGNORECASE,
        ),
        weight=0.76,
        high_severity=False,
    ),
)

_SOFT_SECRET_PATTERN = re.compile(r"\b(?:otp|pin|cvv|password)\b", re.IGNORECASE)


def unable_to_assess(language: str, reason: UncertaintyReason) -> AnalysisResult:
    lang = language if language in SUPPORTED_LANGUAGES else "en-IN"
    return AnalysisResult(
        risk_level="unable_to_assess",
        confidence=0.0,
        signals=[],
        recommended_action=pick_lang(RECOMMENDED_ACTIONS["unable_to_assess"], lang),
        needs_confirmation=False,
        language=lang,
        diagnostics=AnalysisDiagnostics(uncertainty_reason=reason),
    )


def _verbatim_slice(text: str, candidate: str) -> str | None:
    stripped = candidate.strip()
    if not stripped:
        return None
    if stripped in text:
        return stripped
    idx = text.lower().find(stripped.lower())
    if idx != -1:
        return text[idx : idx + len(stripped)]
    return None


def _analyze_with_rules(text: str, language: str, stt_confidence: float | None) -> AnalysisResult:
    signals: list[AnalysisSignal] = []
    max_weight = 0.0
    has_high_rule = False
    defensive = bool(_DEFENSIVE_PATTERNS.search(text))

    for rule in _SIGNAL_RULES:
        match = rule.pattern.search(text)
        if not match:
            continue
        if rule.signal_type == "otp_request" and defensive:
            continue
        evidence = match.group(0).strip()
        if not evidence:
            continue
        signals.append(
            AnalysisSignal(
                type=rule.signal_type,
                evidence=evidence,
                explanation=pick_lang(SIGNAL_EXPLANATIONS[rule.signal_type], language),
            )
        )
        max_weight = max(max_weight, rule.weight)
        if rule.high_severity:
            has_high_rule = True

    needs_confirmation = False
    if not signals and not defensive and _SOFT_SECRET_PATTERN.search(text):
        match = _SOFT_SECRET_PATTERN.search(text)
        if match:
            signals.append(
                AnalysisSignal(
                    type="otp_request",
                    evidence=match.group(0),
                    explanation=pick_lang(SIGNAL_EXPLANATIONS["otp_request"], language),
                )
            )
            max_weight = 0.58
            needs_confirmation = True

    if not signals:
        risk_level: RiskLevel = "low"
        confidence = 0.78 if len(text.split()) >= 5 else 0.62
    elif has_high_rule or len(signals) >= 2:
        risk_level = "high"
        confidence = min(0.96, round(max_weight + 0.03 * max(0, len(signals) - 1), 2))
    else:
        risk_level = "medium"
        confidence = round(max_weight, 2)

    if stt_confidence is not None and stt_confidence < CONFIRMATION_CONFIDENCE_THRESHOLD and signals:
        needs_confirmation = True
        confidence = round(min(confidence, stt_confidence), 2)

    return AnalysisResult(
        risk_level=risk_level,
        confidence=confidence,
        signals=signals,
        recommended_action=pick_lang(RECOMMENDED_ACTIONS[risk_level], language),
        needs_confirmation=needs_confirmation,
        language=language,
        diagnostics=AnalysisDiagnostics(uncertainty_reason=None),
    )


def _validate_llm_payload(raw: dict[str, object], text: str, language: str) -> AnalysisResult | None:
    try:
        risk_level = raw["risk_level"]
        confidence = float(raw["confidence"])  # type: ignore[arg-type]
        raw_signals = raw.get("signals", [])
        recommended_action = str(raw.get("recommended_action", "")).strip()
        needs_confirmation = bool(raw.get("needs_confirmation", False))
    except (KeyError, TypeError, ValueError):
        return None

    if risk_level not in ("low", "medium", "high", "unable_to_assess") or not recommended_action:
        return None
    if not isinstance(raw_signals, list):
        return None

    validated_signals: list[AnalysisSignal] = []
    for item in raw_signals:
        if not isinstance(item, dict):
            return None
        sig_type = item.get("type")
        evidence_raw = str(item.get("evidence", ""))
        explanation = str(item.get("explanation", "")).strip()
        verbatim = _verbatim_slice(text, evidence_raw)
        if not verbatim or not explanation:
            return None
        try:
            validated_signals.append(
                AnalysisSignal(type=sig_type, evidence=verbatim, explanation=explanation)  # type: ignore[arg-type]
            )
        except Exception:
            return None

    uncertainty: UncertaintyReason | None = None
    if risk_level == "unable_to_assess":
        raw_diag = raw.get("diagnostics")
        reason = raw_diag.get("uncertainty_reason") if isinstance(raw_diag, dict) else None
        uncertainty = reason if reason in (
            "low_transcription_confidence",
            "insufficient_audio",
            "unsupported_language",
            "analysis_failed",
            "empty_transcript",
        ) else "analysis_failed"

    try:
        return AnalysisResult(
            risk_level=risk_level,  # type: ignore[arg-type]
            confidence=max(0.0, min(1.0, round(confidence, 2))),
            signals=validated_signals,
            recommended_action=recommended_action,
            needs_confirmation=needs_confirmation,
            language=language,
            diagnostics=AnalysisDiagnostics(uncertainty_reason=uncertainty),
        )
    except Exception:
        return None


async def _analyze_with_llm(text: str, language: str, settings: Settings) -> AnalysisResult | None:
    system_prompt = (
        "You are Kavach, a scam-intervention analyzer for Indian phone conversations. "
        "Return strict JSON matching: "
        '{"risk_level":"low|medium|high|unable_to_assess","confidence":0.0,'
        '"signals":[{"type":"otp_request|money_transfer|remote_access|threat|impersonation|secrecy",'
        '"evidence":"exact verbatim substring from transcript","explanation":"simple non-alarmist reason"}],'
        '"recommended_action":"safe next step","needs_confirmation":false,'
        '"diagnostics":{"uncertainty_reason":null}}. '
        "Never invent evidence substrings. Low never means safe."
    )
    content = await chat_completion(
        settings,
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Language: {language}\nTranscript: {text}"},
        ],
        temperature=0.1,
        json_mode=True,
    )
    if not content:
        return None
    try:
        parsed = json.loads(content)
        if not isinstance(parsed, dict):
            return None
    except Exception:
        return None

    return _validate_llm_payload(parsed, text, language)


async def analyze_transcript(
    text: str,
    language: str,
    settings: Settings,
    stt_confidence: float | None = None,
) -> AnalysisResult:
    if language not in SUPPORTED_LANGUAGES:
        return unable_to_assess(language, "unsupported_language")

    cleaned = text.strip()
    if not cleaned:
        return unable_to_assess(language, "empty_transcript")
    if len(cleaned) < 4:
        return unable_to_assess(language, "insufficient_audio")
    if stt_confidence is not None and stt_confidence < LOW_STT_CONFIDENCE_THRESHOLD:
        return unable_to_assess(language, "low_transcription_confidence")

    provider = settings.analysis_provider.strip().lower()
    if provider == "none":
        return unable_to_assess(language, "analysis_failed")

    if provider == "llm" and settings.analysis_configured:
        try:
            llm_result = await _analyze_with_llm(cleaned, language, settings)
        except LLMRateLimitError:
            return _analyze_with_rules(cleaned, language, stt_confidence)
        if llm_result is None:
            return unable_to_assess(language, "analysis_failed")
        return llm_result

    return _analyze_with_rules(cleaned, language, stt_confidence)

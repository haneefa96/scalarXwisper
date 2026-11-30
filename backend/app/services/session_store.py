from dataclasses import dataclass, field
from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4

from app.schemas import AnalysisResult, AnalysisSignal, RiskLevel, SessionSummary

_RISK_RANK: dict[RiskLevel, int] = {
    "unable_to_assess": 0,
    "low": 1,
    "medium": 2,
    "high": 3,
}


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


@dataclass
class SessionState:
    session_id: str
    language: str
    started_at: str
    stopped_at: str | None = None
    highest_risk: RiskLevel = "unable_to_assess"
    signals: list[AnalysisSignal] = field(default_factory=list)
    turns_count: int = 0

    def record_analysis(self, result: AnalysisResult) -> None:
        self.turns_count += 1
        if _RISK_RANK[result.risk_level] > _RISK_RANK[self.highest_risk]:
            self.highest_risk = result.risk_level
        seen = {(s.type, s.evidence) for s in self.signals}
        for signal in result.signals:
            key = (signal.type, signal.evidence)
            if key not in seen:
                self.signals.append(signal)
                seen.add(key)

    def to_summary(self) -> SessionSummary:
        return SessionSummary(
            risk_level=self.highest_risk,
            signal_count=len(self.signals),
        )


class SessionStore:
    def __init__(self) -> None:
        self._sessions: dict[str, SessionState] = {}
        self._lock = Lock()

    def create(self, language: str) -> SessionState:
        session = SessionState(
            session_id=str(uuid4()),
            language=language,
            started_at=utc_now_iso(),
        )
        with self._lock:
            self._sessions[session.session_id] = session
        return session

    def get(self, session_id: str) -> SessionState | None:
        with self._lock:
            return self._sessions.get(session_id)

    def stop(self, session_id: str) -> SessionState | None:
        with self._lock:
            session = self._sessions.get(session_id)
            if session is None:
                return None
            if session.stopped_at is None:
                session.stopped_at = utc_now_iso()
            return session


session_store = SessionStore()

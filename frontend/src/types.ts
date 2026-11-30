export type LanguageCode = "en-IN" | "hi-IN" | "kn-IN";

export type RiskLevel = "low" | "medium" | "high" | "unable_to_assess";

export type SignalType =
  | "otp_request"
  | "money_transfer"
  | "remote_access"
  | "threat"
  | "impersonation"
  | "secrecy";

export type UncertaintyReason =
  | "low_transcription_confidence"
  | "insufficient_audio"
  | "unsupported_language"
  | "analysis_failed"
  | "empty_transcript";

export type SessionLifecycleState =
  | "not_listening"
  | "requesting_permission"
  | "listening"
  | "processing"
  | "paused"
  | "stopped";

export type ActiveTab = "home" | "session" | "sample" | "ask" | "contact" | "help";

export interface HealthResponse {
  status: string;
  version: string;
  environment: string;
  providers: {
    stt: "configured" | "missing";
    analysis: "configured" | "missing";
    supabase: "configured" | "missing";
  };
}

export interface SessionCreateResponse {
  session_id: string;
  language: LanguageCode;
  started_at: string;
}

export interface SessionStopResponse {
  session_id: string;
  stopped_at: string;
  summary: {
    risk_level: RiskLevel;
    signal_count: number;
  };
}

export interface AnalysisSignal {
  type: SignalType;
  evidence: string;
  explanation: string;
}

export interface AnalysisResult {
  risk_level: RiskLevel;
  confidence: number;
  signals: AnalysisSignal[];
  recommended_action: string;
  needs_confirmation: boolean;
  language: string;
  diagnostics: {
    uncertainty_reason: UncertaintyReason | null;
  };
}

export interface TranscriptSegment {
  id: string;
  speaker: "live" | "caller" | "user";
  text: string;
  isFinal: boolean;
  confidence: number;
}

export interface AskResponse {
  answer: string;
  spoken_text: string;
  language: LanguageCode;
  audio_url: string | null;
}

export interface ScenarioTurn {
  speaker: "caller" | "user";
  text: string;
}

export interface ScenarioItem {
  id: string;
  title: string;
  language: LanguageCode;
  synthetic: boolean;
  turns: ScenarioTurn[];
}

export interface AlertPreviewResponse {
  to: string;
  channel: "sms" | "whatsapp";
  body: string;
  send_supported: boolean;
}

export interface AlertConfirmResponse {
  sent: boolean;
  reason: string;
}

export type WsServerFrame =
  | { type: "session_started"; session_id: string; language: LanguageCode }
  | {
      type: "transcript";
      segment_id: string;
      text: string;
      is_final: boolean;
      confidence: number;
    }
  | { type: "analysis"; segment_id: string; result: AnalysisResult }
  | {
      type: "answer";
      request_id: string;
      answer: string;
      spoken_text: string;
      language: LanguageCode;
    }
  | {
      type: "status";
      state: "listening" | "processing" | "paused" | "stopped";
      detail: string | null;
    }
  | { type: "error"; code: string; message: string; retryable: boolean };

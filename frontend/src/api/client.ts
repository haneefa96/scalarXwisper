// import type {
//   AlertConfirmResponse,
//   AlertPreviewResponse,
//   AnalysisResult,
//   AnalysisSignal,
//   AskResponse,
//   HealthResponse,
//   LanguageCode,
//   ScenarioItem,
//   SessionCreateResponse,
//   SessionStopResponse,
// } from "../types";

// async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
//   const response = await fetch(url, {
//     headers: {
//       "Content-Type": "application/json",
//       Accept: "application/json",
//       ...init?.headers,
//     },
//     ...init,
//   });
//   if (!response.ok) {
//     const detail = await response.text().catch(() => "");
//     throw new Error(detail || `HTTP ${response.status}`);
//   }
//   return (await response.json()) as T;
// }

// export function fetchHealth(): Promise<HealthResponse> {
//   return requestJson<HealthResponse>("/api/v1/health");
// }

// export function createSession(language: LanguageCode): Promise<SessionCreateResponse> {
//   return requestJson<SessionCreateResponse>("/api/v1/sessions", {
//     method: "POST",
//     body: JSON.stringify({ language }),
//   });
// }

// export function stopSession(sessionId: string): Promise<SessionStopResponse> {
//   return requestJson<SessionStopResponse>(`/api/v1/sessions/${encodeURIComponent(sessionId)}`, {
//     method: "DELETE",
//   });
// }

// export function analyzeText(
//   text: string,
//   language: LanguageCode,
//   sessionId: string | null,
//   confidence?: number
// ): Promise<AnalysisResult> {
//   return requestJson<AnalysisResult>("/api/v1/analyze", {
//     method: "POST",
//     body: JSON.stringify({
//       text,
//       language,
//       session_id: sessionId,
//       ...(confidence !== undefined ? { confidence } : {}),
//     }),
//   });
// }

// export function askKavach(
//   question: string,
//   language: LanguageCode,
//   signals: AnalysisSignal[]
// ): Promise<AskResponse> {
//   return requestJson<AskResponse>("/api/v1/ask", {
//     method: "POST",
//     body: JSON.stringify({
//       question,
//       language,
//       context: signals.map((s) => ({ type: s.type, evidence: s.evidence })),
//     }),
//   });
// }

// export async function fetchScenarios(): Promise<ScenarioItem[]> {
//   const data = await requestJson<{ scenarios: ScenarioItem[] }>("/api/v1/scenarios");
//   return data.scenarios;
// }

// export function previewAlert(
//   sessionId: string,
//   contactName: string,
//   channel: "sms" | "whatsapp"
// ): Promise<AlertPreviewResponse> {
//   return requestJson<AlertPreviewResponse>(
//     `/api/v1/sessions/${encodeURIComponent(sessionId)}/alert/preview`,
//     {
//       method: "POST",
//       body: JSON.stringify({ contact_name: contactName, channel }),
//     }
//   );
// }

// export function confirmAlert(
//   sessionId: string,
//   contactName: string,
//   channel: "sms" | "whatsapp",
//   body: string
// ): Promise<AlertConfirmResponse> {
//   return requestJson<AlertConfirmResponse>(
//     `/api/v1/sessions/${encodeURIComponent(sessionId)}/alert/confirm`,
//     {
//       method: "POST",
//       body: JSON.stringify({ contact_name: contactName, channel, body }),
//     }
//   );
// }

// export function buildSessionWsUrl(language: LanguageCode, sessionId: string): string {
//   const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
//   const params = new URLSearchParams({ language, session_id: sessionId });
//   return `${protocol}//${window.location.host}/ws/session?${params.toString()}`;
// }

import type {
  AlertConfirmResponse,
  AlertPreviewResponse,
  AnalysisResult,
  AnalysisSignal,
  AskResponse,
  HealthResponse,
  LanguageCode,
  ScenarioItem,
  SessionCreateResponse,
  SessionStopResponse,
} from "../types";

// Backend URL from Vercel environment variables
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || window.location.origin
).replace(/\/+$/, "");

// Common API request function
async function requestJson<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...init?.headers,
    },
    ...init,
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(detail || `HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}

export function fetchHealth(): Promise<HealthResponse> {
  return requestJson<HealthResponse>("/api/v1/health");
}

export function createSession(
  language: LanguageCode
): Promise<SessionCreateResponse> {
  return requestJson<SessionCreateResponse>("/api/v1/sessions", {
    method: "POST",
    body: JSON.stringify({ language }),
  });
}

export function stopSession(
  sessionId: string
): Promise<SessionStopResponse> {
  return requestJson<SessionStopResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}`,
    {
      method: "DELETE",
    }
  );
}

export function analyzeText(
  text: string,
  language: LanguageCode,
  sessionId: string | null,
  confidence?: number
): Promise<AnalysisResult> {
  return requestJson<AnalysisResult>("/api/v1/analyze", {
    method: "POST",
    body: JSON.stringify({
      text,
      language,
      session_id: sessionId,
      ...(confidence !== undefined ? { confidence } : {}),
    }),
  });
}

export function askKavach(
  question: string,
  language: LanguageCode,
  signals: AnalysisSignal[]
): Promise<AskResponse> {
  return requestJson<AskResponse>("/api/v1/ask", {
    method: "POST",
    body: JSON.stringify({
      question,
      language,
      context: signals.map((s) => ({
        type: s.type,
        evidence: s.evidence,
      })),
    }),
  });
}

export async function fetchScenarios(): Promise<ScenarioItem[]> {
  const data = await requestJson<{ scenarios: ScenarioItem[] }>(
    "/api/v1/scenarios"
  );

  return data.scenarios;
}

export function previewAlert(
  sessionId: string,
  contactName: string,
  channel: "sms" | "whatsapp"
): Promise<AlertPreviewResponse> {
  return requestJson<AlertPreviewResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/alert/preview`,
    {
      method: "POST",
      body: JSON.stringify({
        contact_name: contactName,
        channel,
      }),
    }
  );
}

export function confirmAlert(
  sessionId: string,
  contactName: string,
  channel: "sms" | "whatsapp",
  body: string
): Promise<AlertConfirmResponse> {
  return requestJson<AlertConfirmResponse>(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/alert/confirm`,
    {
      method: "POST",
      body: JSON.stringify({
        contact_name: contactName,
        channel,
        body,
      }),
    }
  );
}

// WebSocket connection to the Render backend
export function buildSessionWsUrl(
  language: LanguageCode,
  sessionId: string
): string {
  const backendUrl = new URL(API_BASE_URL);

  backendUrl.protocol =
    backendUrl.protocol === "https:" ? "wss:" : "ws:";

  const params = new URLSearchParams({
    language,
    session_id: sessionId,
  });

  return `${backendUrl.origin}/ws/session?${params.toString()}`;
}

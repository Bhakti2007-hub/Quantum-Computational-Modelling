import type {
  ConfigValidationRequest,
  ConfigValidationResponse,
  HealthResponse,
  SystemStatusResponse,
} from '../types/lab';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

async function requestJson<T>(path: string, init?: RequestInit): Promise<{ data: T; latencyMs: number }> {
  const start = performance.now();
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  const latencyMs = Math.round(performance.now() - start);

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) {
        detail = typeof errBody.detail === 'string' ? errBody.detail : JSON.stringify(errBody.detail);
      }
    } catch {
      // keep default HTTP status message
    }
    throw new Error(detail);
  }

  const data = (await response.json()) as T;
  return { data, latencyMs };
}

export function fetchHealth() {
  return requestJson<HealthResponse>('/api/health');
}

export function fetchSystemStatus() {
  return requestJson<SystemStatusResponse>('/api/system/status');
}

export function validateLabConfig(payload: ConfigValidationRequest) {
  return requestJson<ConfigValidationResponse>('/api/system/validate-config', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

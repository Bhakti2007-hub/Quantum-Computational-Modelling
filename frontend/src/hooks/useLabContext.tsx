import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchHealth, fetchSystemStatus, validateLabConfig } from '../services/api';
import type {
  ConfigValidationResponse,
  HealthResponse,
  LabConfigState,
  SystemStatusResponse,
} from '../types/lab';

interface LabContextValue {
  config: LabConfigState;
  updateConfig: (patch: Partial<LabConfigState>) => void;
  resetConfig: () => void;
  health: HealthResponse | null;
  systemStatus: SystemStatusResponse | null;
  backendOnline: boolean;
  backendLoading: boolean;
  backendError: string | null;
  latencyMs: number | null;
  lastValidation: ConfigValidationResponse | null;
  validating: boolean;
  validationError: string | null;
  refreshBackend: () => Promise<void>;
  runConfigValidation: (override?: Partial<LabConfigState>) => Promise<void>;
}

export const DEFAULT_LAB_CONFIG: LabConfigState = {
  model: 'ising',
  geometry: 'triangular',
  nx: 4,
  ny: 4,
  j_coupling: -1.0,
  h_field: 0.0,
  temperature: 1.5,
  boundary: 'open',
  preset: 'antiferromagnetic',
  seed: 42,
};

const LabContext = createContext<LabContextValue | null>(null);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<LabConfigState>(DEFAULT_LAB_CONFIG);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const [backendLoading, setBackendLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [lastValidation, setLastValidation] = useState<ConfigValidationResponse | null>(null);
  const [validating, setValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const refreshBackend = useCallback(async () => {
    setBackendLoading(true);
    setBackendError(null);
    try {
      const [hRes, sRes] = await Promise.all([fetchHealth(), fetchSystemStatus()]);
      setHealth(hRes.data);
      setSystemStatus(sRes.data);
      setLatencyMs(hRes.latencyMs);
      setBackendOnline(true);
    } catch (err) {
      setBackendOnline(false);
      setBackendError(err instanceof Error ? err.message : 'Unable to reach backend API');
    } finally {
      setBackendLoading(false);
    }
  }, []);

  const runConfigValidation = useCallback(
    async (override?: Partial<LabConfigState>) => {
      const merged = { ...config, ...(override ?? {}) };
      setValidating(true);
      setValidationError(null);
      try {
        const res = await validateLabConfig({
          model: merged.model,
          geometry: merged.geometry,
          nx: merged.nx,
          ny: merged.ny,
          j_coupling: merged.j_coupling,
          h_field: merged.h_field,
          temperature: merged.temperature,
          boundary: merged.boundary,
        });
        setLastValidation(res.data);
        setLatencyMs(res.latencyMs);
        setBackendOnline(true);
      } catch (err) {
        setValidationError(err instanceof Error ? err.message : 'Validation request failed');
      } finally {
        setValidating(false);
      }
    },
    [config],
  );

  useEffect(() => {
    void refreshBackend();
  }, [refreshBackend]);

  const updateConfig = useCallback((patch: Partial<LabConfigState>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_LAB_CONFIG);
  }, []);

  const value = useMemo<LabContextValue>(
    () => ({
      config,
      updateConfig,
      resetConfig,
      health,
      systemStatus,
      backendOnline,
      backendLoading,
      backendError,
      latencyMs,
      lastValidation,
      validating,
      validationError,
      refreshBackend,
      runConfigValidation,
    }),
    [
      config,
      updateConfig,
      resetConfig,
      health,
      systemStatus,
      backendOnline,
      backendLoading,
      backendError,
      latencyMs,
      lastValidation,
      validating,
      validationError,
      refreshBackend,
      runConfigValidation,
    ],
  );

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
};

export function useLab(): LabContextValue {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error('useLab must be used within LabProvider');
  }
  return ctx;
}

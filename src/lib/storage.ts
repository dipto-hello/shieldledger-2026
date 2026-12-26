import type { PolicySettings } from '../types/domain';
import { DEFAULT_POLICY_SETTINGS } from '../data/seed';

export const STORAGE_KEY = 'shieldledger_policy_settings_v1';

// In-memory fallback when localStorage is unavailable (private browsing, SSR, tests)
let memoryFallback: string | null = null;

function isValidPolicySettings(value: unknown): value is PolicySettings {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.freshnessWindowDays === 'number' &&
    Number.isFinite(v.freshnessWindowDays) &&
    v.freshnessWindowDays >= 7 &&
    v.freshnessWindowDays <= 365 &&
    typeof v.edrThresholdPct === 'number' &&
    Number.isFinite(v.edrThresholdPct) &&
    v.edrThresholdPct >= 50 &&
    v.edrThresholdPct <= 100 &&
    Array.isArray(v.disabledRuleIds) &&
    v.disabledRuleIds.every((id) => typeof id === 'string')
  );
}

export function loadPolicySettings(): PolicySettings {
  try {
    const raw =
      typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(STORAGE_KEY)
        : memoryFallback;
    if (!raw) return { ...DEFAULT_POLICY_SETTINGS, disabledRuleIds: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!isValidPolicySettings(parsed)) {
      return { ...DEFAULT_POLICY_SETTINGS, disabledRuleIds: [] };
    }
    return {
      freshnessWindowDays: Math.round(parsed.freshnessWindowDays),
      edrThresholdPct: Math.round(parsed.edrThresholdPct),
      disabledRuleIds: [...parsed.disabledRuleIds],
    };
  } catch {
    return { ...DEFAULT_POLICY_SETTINGS, disabledRuleIds: [] };
  }
}

export function savePolicySettings(settings: PolicySettings): boolean {
  const sanitized: PolicySettings = {
    freshnessWindowDays: Math.round(Math.min(365, Math.max(7, settings.freshnessWindowDays))),
    edrThresholdPct: Math.round(Math.min(100, Math.max(50, settings.edrThresholdPct))),
    disabledRuleIds: [...new Set(settings.disabledRuleIds)],
  };
  const serialized = JSON.stringify(sanitized);
  memoryFallback = serialized;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, serialized);
      return true;
    }
  } catch {
    return false;
  }
  return true;
}

export function clearPolicySettings(): boolean {
  memoryFallback = null;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
      return true;
    }
  } catch {
    return false;
  }
  return true;
}

export function inspectRawStorage(): { key: string; raw: string | null; persistedInBrowser: boolean } {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return {
        key: STORAGE_KEY,
        raw: window.localStorage.getItem(STORAGE_KEY),
        persistedInBrowser: true,
      };
    }
  } catch {
    // Fallback below
  }
  return {
    key: STORAGE_KEY,
    raw: memoryFallback,
    persistedInBrowser: false,
  };
}

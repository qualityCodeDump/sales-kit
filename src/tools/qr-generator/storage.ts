import type { QrMode } from './qr';

export const QR_LAST_MODE_KEY = 'prefs.qrLastMode';
export const QR_RECENT_KEY = 'prefs.qrRecent';
export const MAX_QR_RECENT = 5;

const VALID_MODES = new Set<QrMode>(['text', 'url', 'wifi', 'tel', 'mailto']);

export interface QrRecentEntry {
  mode: QrMode;
  payload: string;
  label: string;
  lastUsedAt: string;
}

export function getQrLastMode(): QrMode {
  try {
    const raw = window.localStorage.getItem(QR_LAST_MODE_KEY);
    if (raw && VALID_MODES.has(raw as QrMode)) {
      return raw as QrMode;
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'text';
}

export function saveQrLastMode(mode: QrMode): void {
  try {
    window.localStorage.setItem(QR_LAST_MODE_KEY, mode);
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

function isValidRecentEntry(value: unknown): value is QrRecentEntry {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.mode === 'string' &&
    VALID_MODES.has(item.mode as QrMode) &&
    typeof item.payload === 'string' &&
    typeof item.label === 'string' &&
    typeof item.lastUsedAt === 'string'
  );
}

export function getQrRecent(): QrRecentEntry[] {
  try {
    const raw = window.localStorage.getItem(QR_RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidRecentEntry).slice(0, MAX_QR_RECENT);
  } catch {
    return [];
  }
}

export function saveQrRecentEntry(entry: Omit<QrRecentEntry, 'lastUsedAt'>): QrRecentEntry[] {
  const current = getQrRecent();
  const nextEntry: QrRecentEntry = {
    ...entry,
    lastUsedAt: new Date().toISOString(),
  };
  const next = [nextEntry, ...current.filter((item) => item.payload !== entry.payload)].slice(
    0,
    MAX_QR_RECENT
  );
  try {
    window.localStorage.setItem(QR_RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
  return next;
}

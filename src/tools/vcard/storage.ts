import { parseVcardFields, type VcardRecentFields } from './vcard';

export const VCARD_RECENT_KEY = 'prefs.vcardRecent';
export const MAX_VCARD_RECENT = 5;

export interface VcardRecentEntry {
  label: string;
  vcard: string;
  filename: string;
  fields: VcardRecentFields;
  lastUsedAt: string;
}

function isValidFields(value: unknown): value is VcardRecentFields {
  if (!value || typeof value !== 'object') return false;
  const f = value as Record<string, unknown>;
  return (
    typeof f.name === 'string' &&
    typeof f.company === 'string' &&
    typeof f.title === 'string' &&
    typeof f.phone === 'string' &&
    typeof f.email === 'string' &&
    typeof f.website === 'string' &&
    typeof f.address === 'string' &&
    typeof f.note === 'string'
  );
}

function normalizeRecentEntry(value: unknown): VcardRecentEntry | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  if (
    typeof item.label !== 'string' ||
    typeof item.vcard !== 'string' ||
    typeof item.filename !== 'string' ||
    typeof item.lastUsedAt !== 'string'
  ) {
    return null;
  }
  const fields = isValidFields(item.fields)
    ? item.fields
    : parseVcardFields(item.vcard, item.label);
  return {
    label: item.label,
    vcard: item.vcard,
    filename: item.filename,
    fields,
    lastUsedAt: item.lastUsedAt,
  };
}

export function getVcardRecent(): VcardRecentEntry[] {
  try {
    const raw = window.localStorage.getItem(VCARD_RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const entries: VcardRecentEntry[] = [];
    for (const item of parsed) {
      const normalized = normalizeRecentEntry(item);
      if (normalized) entries.push(normalized);
      if (entries.length >= MAX_VCARD_RECENT) break;
    }
    return entries;
  } catch {
    return [];
  }
}

export function saveVcardRecent(
  entry: Omit<VcardRecentEntry, 'lastUsedAt'>
): VcardRecentEntry[] {
  const current = getVcardRecent();
  const nextEntry: VcardRecentEntry = {
    ...entry,
    lastUsedAt: new Date().toISOString(),
  };
  const next = [nextEntry, ...current.filter((item) => item.vcard !== entry.vcard)].slice(
    0,
    MAX_VCARD_RECENT
  );
  try {
    window.localStorage.setItem(VCARD_RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
  return next;
}

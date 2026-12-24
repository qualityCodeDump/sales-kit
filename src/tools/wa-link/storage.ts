import { db } from '../../storage/schema';
import { DEFAULT_COUNTRY_CODE } from './wa';

export const RECENT_WA_NUMBERS_KEY = 'prefs.recentWaNumbers';
export const WA_DEFAULT_COUNTRY_KEY = 'prefs.waDefaultCountry';
export const MAX_RECENT_WA_NUMBERS = 5;

export interface RecentWaNumber {
  label?: string;
  digits: string;
  lastUsedAt: string;
}

export interface SavedWaTemplate {
  id: string;
  title: string;
  body: string;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getRecentWaNumbers(): RecentWaNumber[] {
  try {
    const raw = window.localStorage.getItem(RECENT_WA_NUMBERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentWaNumber =>
          isObjectRecord(item) &&
          typeof item.digits === 'string' &&
          typeof item.lastUsedAt === 'string'
      )
      .slice(0, MAX_RECENT_WA_NUMBERS);
  } catch {
    return [];
  }
}

export function saveRecentWaNumber(digits: string, label?: string): RecentWaNumber[] {
  const cleanDigits = digits.replace(/\D/g, '');
  if (!cleanDigits) return getRecentWaNumbers();

  const current = getRecentWaNumbers();
  const nextEntry: RecentWaNumber = {
    digits: cleanDigits,
    label: label?.trim() || undefined,
    lastUsedAt: new Date().toISOString(),
  };

  const next = [
    nextEntry,
    ...current.filter((item) => item.digits !== cleanDigits),
  ].slice(0, MAX_RECENT_WA_NUMBERS);

  try {
    window.localStorage.setItem(RECENT_WA_NUMBERS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }

  return next;
}

export function getWaDefaultCountry(): string {
  try {
    const saved = window.localStorage.getItem(WA_DEFAULT_COUNTRY_KEY);
    return saved && /^\d{1,4}$/.test(saved) ? saved : DEFAULT_COUNTRY_CODE;
  } catch {
    return DEFAULT_COUNTRY_CODE;
  }
}

export function saveWaDefaultCountry(code: string): void {
  const clean = code.replace(/\D/g, '');
  if (!clean) return;
  try {
    window.localStorage.setItem(WA_DEFAULT_COUNTRY_KEY, clean);
  } catch {
    // Ignore storage access errors gracefully.
  }
}

export async function getSavedTemplatesForPicker(): Promise<SavedWaTemplate[]> {
  const rows = await db.templates.toArray();
  const results: SavedWaTemplate[] = [];

  for (const row of rows) {
    const rec = row as unknown as Record<string, unknown>;
    const body =
      typeof rec.body === 'string'
        ? rec.body
        : typeof rec.message === 'string'
          ? rec.message
          : typeof rec.text === 'string'
            ? rec.text
            : '';
    if (!body.trim()) continue;
    const title =
      typeof rec.title === 'string' && rec.title.trim()
        ? rec.title.trim()
        : typeof rec.name === 'string' && rec.name.trim()
          ? rec.name.trim()
          : 'Untitled template';
    results.push({
      id: String(row.id ?? title),
      title,
      body,
    });
  }

  return results;
}

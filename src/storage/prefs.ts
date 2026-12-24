export const FAVORITES_KEY = 'prefs.favorites';
export const RECENT_KEY = 'prefs.recent';
export const MAX_RECENT = 6;

function readStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(values));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function getFavorites(): string[] {
  return readStringArray(FAVORITES_KEY);
}

export function toggleFavoriteSlug(slug: string): string[] {
  const current = getFavorites();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  writeStringArray(FAVORITES_KEY, next);
  return next;
}

export function getRecentTools(): string[] {
  return readStringArray(RECENT_KEY).slice(0, MAX_RECENT);
}

export function recordRecentTool(slug: string): string[] {
  const current = getRecentTools();
  const next = [slug, ...current.filter((item) => item !== slug)].slice(0, MAX_RECENT);
  writeStringArray(RECENT_KEY, next);
  return next;
}

export function getAllPrefEntries(): Record<string, string> {
  const entries: Record<string, string> = {};
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('prefs.')) {
        const value = window.localStorage.getItem(key);
        if (value !== null) {
          entries[key] = value;
        }
      }
    }
  } catch {
    // Ignore storage access errors.
  }
  return entries;
}

export function mergePrefEntries(entries: Record<string, string>): void {
  try {
    for (const [key, value] of Object.entries(entries)) {
      if (key.startsWith('prefs.') && typeof value === 'string') {
        window.localStorage.setItem(key, value);
      }
    }
  } catch {
    // Ignore storage access errors.
  }
}

export function clearAllPrefs(): void {
  try {
    window.localStorage.clear();
  } catch {
    // Ignore storage access errors.
  }
}

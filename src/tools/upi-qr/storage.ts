import { db, type RecentPayeeRecord } from '../../storage/schema';

export const UPI_NOTE_PREF_KEY = 'prefs.upiNote';
export const MAX_RECENT_PAYEES = 5;

export async function getRecentPayees(): Promise<RecentPayeeRecord[]> {
  const rows = await db.recentPayees.orderBy('lastUsedAt').reverse().toArray();
  return rows.slice(0, MAX_RECENT_PAYEES);
}

/**
 * Saves a payee into recentPayees, deduplicating by VPA (case-insensitive)
 * and retaining only the 5 most recently used entries.
 */
export async function saveRecentPayee(input: {
  name: string;
  vpa: string;
}): Promise<RecentPayeeRecord[]> {
  const cleanVpa = input.vpa.trim();
  const cleanName = input.name.trim();
  const normalizedVpa = cleanVpa.toLowerCase();
  const now = new Date().toISOString();

  await db.transaction('rw', db.recentPayees, async () => {
    const existing = await db.recentPayees.toArray();
    const duplicateIds = existing
      .filter((row) => row.vpa.trim().toLowerCase() === normalizedVpa && row.id !== undefined)
      .map((row) => row.id as number);

    if (duplicateIds.length > 0) {
      await db.recentPayees.bulkDelete(duplicateIds);
    }

    await db.recentPayees.add({
      vpa: cleanVpa,
      name: cleanName,
      lastUsedAt: now,
    });

    const updated = await db.recentPayees.orderBy('lastUsedAt').reverse().toArray();
    if (updated.length > MAX_RECENT_PAYEES) {
      const overflowIds = updated
        .slice(MAX_RECENT_PAYEES)
        .filter((row) => row.id !== undefined)
        .map((row) => row.id as number);
      if (overflowIds.length > 0) {
        await db.recentPayees.bulkDelete(overflowIds);
      }
    }
  });

  return getRecentPayees();
}

export function getLastUpiNote(): string {
  try {
    return window.localStorage.getItem(UPI_NOTE_PREF_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveLastUpiNote(note: string): void {
  try {
    const trimmed = note.trim();
    if (trimmed.length > 0) {
      window.localStorage.setItem(UPI_NOTE_PREF_KEY, trimmed);
    } else {
      window.localStorage.removeItem(UPI_NOTE_PREF_KEY);
    }
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

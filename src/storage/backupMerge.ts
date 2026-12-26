import type { BusinessDefaults, RecentPayeeRecord, TemplateRecord } from './schema';

export const MAX_RECENT_PAYEES = 5;

const BUSINESS_FIELDS: Array<
  keyof Pick<BusinessDefaults, 'businessName' | 'phone' | 'vpa' | 'gstin' | 'address'>
> = ['businessName', 'phone', 'vpa', 'gstin', 'address'];

function stripId<T extends { id?: number }>(row: T): Omit<T, 'id'> {
  const { id: _ignored, ...rest } = row;
  void _ignored;
  return rest;
}

function canonicalSignature(row: object): string {
  const record = row as Record<string, unknown>;
  const sortedKeys = Object.keys(record)
    .filter((key) => key !== 'id')
    .sort();
  const normalized: Record<string, unknown> = {};
  for (const key of sortedKeys) {
    normalized[key] = record[key];
  }
  return JSON.stringify(normalized);
}

/**
 * Restore semantics for `defaults['business']`:
 * - Non-empty values from backup replace local values.
 * - Empty/missing values in backup leave local values untouched.
 */
export function planDefaultsMerge(
  existing: BusinessDefaults | undefined,
  incoming: BusinessDefaults | undefined
): BusinessDefaults | null {
  if (!incoming) return null;
  if (!existing) {
    return {
      key: 'business',
      businessName: incoming.businessName?.trim() || undefined,
      phone: incoming.phone?.trim() || undefined,
      vpa: incoming.vpa?.trim() || undefined,
      gstin: incoming.gstin?.trim() || undefined,
      address: incoming.address?.trim() || undefined,
      updatedAt: incoming.updatedAt || new Date().toISOString(),
    };
  }

  let changed = false;
  const merged: BusinessDefaults = { ...existing, key: 'business' };
  for (const field of BUSINESS_FIELDS) {
    const current = existing[field]?.trim() ?? '';
    const candidate = incoming[field]?.trim() ?? '';
    if (candidate && candidate !== current) {
      merged[field] = candidate;
      changed = true;
    }
  }
  if (!changed) return null;
  merged.updatedAt = incoming.updatedAt || new Date().toISOString();
  return merged;
}

/**
 * Matches templates by `createdAt`:
 * - If `createdAt` matches, keep the copy with the newer `updatedAt`
 *   (incoming replaces existing only when incoming.updatedAt > existing.updatedAt).
 * - If no `createdAt` match, append incoming as a new row (id stripped for bulkAdd).
 */
export function planTemplateImports(
  existing: TemplateRecord[],
  incoming: TemplateRecord[]
): {
  toAdd: Array<Omit<TemplateRecord, 'id'>>;
  toDeleteIds: number[];
} {
  type Candidate = {
    source: 'existing' | 'incoming';
    record: TemplateRecord;
    ts: number;
  };

  const byCreatedAt = new Map<string, Candidate>();
  const toDeleteIds: number[] = [];
  const unmatchedIncoming: TemplateRecord[] = [];

  const updatedTs = (row: TemplateRecord) => toTimestamp(row.updatedAt ?? row.createdAt);

  for (const row of existing) {
    const createdKey = (row.createdAt ?? '').trim();
    if (!createdKey) continue;
    const candidate: Candidate = { source: 'existing', record: row, ts: updatedTs(row) };
    const prev = byCreatedAt.get(createdKey);
    if (!prev || candidate.ts > prev.ts) {
      if (prev && typeof prev.record.id === 'number') toDeleteIds.push(prev.record.id);
      byCreatedAt.set(createdKey, candidate);
    } else if (typeof row.id === 'number') {
      toDeleteIds.push(row.id);
    }
  }

  for (const row of incoming) {
    const createdKey = (row.createdAt ?? '').trim();
    if (!createdKey) {
      unmatchedIncoming.push(row);
      continue;
    }
    const candidate: Candidate = { source: 'incoming', record: row, ts: updatedTs(row) };
    const prev = byCreatedAt.get(createdKey);
    if (!prev) {
      byCreatedAt.set(createdKey, candidate);
    } else if (candidate.ts > prev.ts) {
      if (prev.source === 'existing' && typeof prev.record.id === 'number') {
        toDeleteIds.push(prev.record.id);
      }
      byCreatedAt.set(createdKey, candidate);
    }
  }

  const toAdd = [
    ...Array.from(byCreatedAt.values())
      .filter((item) => item.source === 'incoming')
      .map((item) => stripId(item.record)),
    ...unmatchedIncoming.map((row) => stripId(row)),
  ];

  return { toAdd, toDeleteIds };
}

function toTimestamp(value: string | undefined): number {
  if (!value) return 0;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Merges recent payees by lowercase trimmed VPA, keeps newer lastUsedAt, caps at 5.
 * Never overwrites existing rows by colliding `id`: incoming winners are stripped for
 * bulkAdd and superseded/evicted existing IDs are returned for deletion.
 */
export function planRecentPayeesMerge(
  existing: RecentPayeeRecord[],
  incoming: RecentPayeeRecord[],
  limit: number = MAX_RECENT_PAYEES
): {
  toAdd: Array<Omit<RecentPayeeRecord, 'id'>>;
  toDeleteIds: number[];
} {
  type Candidate = {
    source: 'existing' | 'incoming';
    record: RecentPayeeRecord;
    normVpa: string;
    ts: number;
  };

  const bestByVpa = new Map<string, Candidate>();
  const toDeleteIds: number[] = [];

  for (const row of existing) {
    const normVpa = row.vpa.trim().toLowerCase();
    if (!normVpa) continue;
    const candidate: Candidate = { source: 'existing', record: row, normVpa, ts: toTimestamp(row.lastUsedAt) };
    const prev = bestByVpa.get(normVpa);
    if (!prev || candidate.ts > prev.ts) {
      if (prev && typeof prev.record.id === 'number') toDeleteIds.push(prev.record.id);
      bestByVpa.set(normVpa, candidate);
    } else if (typeof row.id === 'number') {
      toDeleteIds.push(row.id);
    }
  }

  for (const row of incoming) {
    const normVpa = row.vpa.trim().toLowerCase();
    if (!normVpa) continue;
    const candidate: Candidate = { source: 'incoming', record: row, normVpa, ts: toTimestamp(row.lastUsedAt) };
    const prev = bestByVpa.get(normVpa);
    if (!prev) {
      bestByVpa.set(normVpa, candidate);
    } else if (candidate.ts > prev.ts) {
      if (prev.source === 'existing' && typeof prev.record.id === 'number') {
        toDeleteIds.push(prev.record.id);
      }
      bestByVpa.set(normVpa, candidate);
    }
  }

  const ranked = Array.from(bestByVpa.values()).sort((a, b) => b.ts - a.ts);
  const kept = ranked.slice(0, limit);
  const evicted = ranked.slice(limit);

  for (const item of evicted) {
    if (item.source === 'existing' && typeof item.record.id === 'number') {
      toDeleteIds.push(item.record.id);
    }
  }

  const toAdd = kept
    .filter((item) => item.source === 'incoming')
    .map((item) => stripId(item.record));

  return { toAdd, toDeleteIds };
}

/**
 * Append planner for generic auto-increment tables (leads, quotes, invoices).
 * Strips colliding `id`s so bulkAdd assigns new IDs, skipping exact duplicate payloads.
 */
export function planAppendRecords<T extends { id?: number }>(
  existing: T[],
  incoming: T[]
): Array<Omit<T, 'id'>> {
  const seen = new Set<string>();
  for (const row of existing) {
    seen.add(canonicalSignature(row));
  }

  const toAdd: Array<Omit<T, 'id'>> = [];
  for (const row of incoming) {
    const sig = canonicalSignature(row);
    if (seen.has(sig)) continue;
    seen.add(sig);
    toAdd.push(stripId(row));
  }
  return toAdd;
}

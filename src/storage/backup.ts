import { clearAllPrefs, getAllPrefEntries, mergePrefEntries } from './prefs';
import {
  DB_VERSION,
  db,
  type BusinessDefaults,
  type InvoiceRecord,
  type LeadRecord,
  type QuoteRecord,
  type RecentPayeeRecord,
  type TemplateRecord,
} from './schema';

export interface ExportPayload {
  dbVersion: number;
  exportedAt: string;
  defaults: BusinessDefaults[];
  leads: LeadRecord[];
  quotes: QuoteRecord[];
  invoices: InvoiceRecord[];
  templates: TemplateRecord[];
  recentPayees: RecentPayeeRecord[];
  prefs: Record<string, string>;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function exportAllData(): Promise<ExportPayload> {
  const [defaults, leads, quotes, invoices, templates, recentPayees] = await Promise.all([
    db.defaults.toArray(),
    db.leads.toArray(),
    db.quotes.toArray(),
    db.invoices.toArray(),
    db.templates.toArray(),
    db.recentPayees.toArray(),
  ]);

  return {
    dbVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    defaults,
    leads,
    quotes,
    invoices,
    templates,
    recentPayees,
    prefs: getAllPrefEntries(),
  };
}

export async function importAllData(rawText: string): Promise<{ defaultsCount: number; prefsCount: number }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('This file is not valid JSON.');
  }

  if (!isObjectRecord(parsed)) {
    throw new Error('Backup file must contain a JSON object.');
  }

  if (parsed.dbVersion !== DB_VERSION) {
    throw new Error(
      `Unsupported backup version (${String(parsed.dbVersion ?? 'missing')}). Expected version ${DB_VERSION}.`
    );
  }

  const defaults = asArray<BusinessDefaults>(parsed.defaults).filter(
    (row) => isObjectRecord(row) && typeof row.key === 'string'
  );
  const leads = asArray<LeadRecord>(parsed.leads).filter(isObjectRecord);
  const quotes = asArray<QuoteRecord>(parsed.quotes).filter(isObjectRecord);
  const invoices = asArray<InvoiceRecord>(parsed.invoices).filter(isObjectRecord);
  const templates = asArray<TemplateRecord>(parsed.templates).filter(isObjectRecord);
  const recentPayees = asArray<RecentPayeeRecord>(parsed.recentPayees).filter(
    (row) => isObjectRecord(row) && typeof row.vpa === 'string'
  );

  await db.transaction(
    'rw',
    [db.defaults, db.leads, db.quotes, db.invoices, db.templates, db.recentPayees],
    async () => {
      if (defaults.length > 0) await db.defaults.bulkPut(defaults);
      if (leads.length > 0) await db.leads.bulkPut(leads);
      if (quotes.length > 0) await db.quotes.bulkPut(quotes);
      if (invoices.length > 0) await db.invoices.bulkPut(invoices);
      if (templates.length > 0) await db.templates.bulkPut(templates);
      if (recentPayees.length > 0) await db.recentPayees.bulkPut(recentPayees);
    }
  );

  let prefsCount = 0;
  if (isObjectRecord(parsed.prefs)) {
    const stringPrefs: Record<string, string> = {};
    for (const [key, value] of Object.entries(parsed.prefs)) {
      if (key.startsWith('prefs.') && typeof value === 'string') {
        stringPrefs[key] = value;
        prefsCount += 1;
      }
    }
    mergePrefEntries(stringPrefs);
  }

  return { defaultsCount: defaults.length, prefsCount };
}

export async function clearAllData(): Promise<void> {
  await db.transaction(
    'rw',
    [db.defaults, db.leads, db.quotes, db.invoices, db.templates, db.recentPayees],
    async () => {
      await Promise.all([
        db.defaults.clear(),
        db.leads.clear(),
        db.quotes.clear(),
        db.invoices.clear(),
        db.templates.clear(),
        db.recentPayees.clear(),
      ]);
    }
  );
  clearAllPrefs();
}

import {
  planAppendRecords,
  planDefaultsMerge,
  planRecentPayeesMerge,
  planTemplateImports,
} from './backupMerge';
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

export async function importAllData(
  rawText: string
): Promise<{ defaultsCount: number; prefsCount: number }> {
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

  let mergedDefaultsCount = 0;

  await db.transaction(
    'rw',
    [db.defaults, db.leads, db.quotes, db.invoices, db.templates, db.recentPayees],
    async () => {
      const [
        existingBusiness,
        existingLeads,
        existingQuotes,
        existingInvoices,
        existingTemplates,
        existingPayees,
      ] = await Promise.all([
        db.defaults.get('business'),
        db.leads.toArray(),
        db.quotes.toArray(),
        db.invoices.toArray(),
        db.templates.toArray(),
        db.recentPayees.toArray(),
      ]);

      const incomingBusiness = defaults.find((row) => row.key === 'business');
      const mergedBusiness = planDefaultsMerge(existingBusiness, incomingBusiness);
      if (mergedBusiness) {
        await db.defaults.put(mergedBusiness);
        mergedDefaultsCount = 1;
      }

      const leadsToAdd = planAppendRecords(existingLeads, leads);
      if (leadsToAdd.length > 0) await db.leads.bulkAdd(leadsToAdd);

      const quotesToAdd = planAppendRecords(existingQuotes, quotes);
      if (quotesToAdd.length > 0) await db.quotes.bulkAdd(quotesToAdd);

      const invoicesToAdd = planAppendRecords(existingInvoices, invoices);
      if (invoicesToAdd.length > 0) await db.invoices.bulkAdd(invoicesToAdd);

      const templatesPlan = planTemplateImports(existingTemplates, templates);
      if (templatesPlan.toDeleteIds.length > 0) {
        await db.templates.bulkDelete(templatesPlan.toDeleteIds);
      }
      if (templatesPlan.toAdd.length > 0) {
        await db.templates.bulkAdd(templatesPlan.toAdd);
      }

      const payeesPlan = planRecentPayeesMerge(existingPayees, recentPayees);
      if (payeesPlan.toDeleteIds.length > 0) {
        await db.recentPayees.bulkDelete(payeesPlan.toDeleteIds);
      }
      if (payeesPlan.toAdd.length > 0) {
        await db.recentPayees.bulkAdd(payeesPlan.toAdd);
      }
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

  return { defaultsCount: mergedDefaultsCount, prefsCount };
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

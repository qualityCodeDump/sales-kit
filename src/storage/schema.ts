import Dexie, { type EntityTable } from 'dexie';

export const DB_VERSION = 1;
export const DB_NAME = 'sales-tools-db';
export const BUSINESS_DEFAULTS_KEY = 'business';

export interface BusinessDefaults {
  key: string;
  businessName?: string;
  phone?: string;
  vpa?: string;
  gstin?: string;
  address?: string;
  updatedAt?: string;
}

export interface LeadRecord {
  id?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface QuoteRecord {
  id?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface InvoiceRecord {
  id?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface TemplateRecord {
  id?: number;
  name?: string;
  body?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface RecentPayeeRecord {
  id?: number;
  vpa: string;
  name?: string;
  lastUsedAt: string;
}

export class SalesToolsDB extends Dexie {
  defaults!: EntityTable<BusinessDefaults, 'key'>;
  leads!: EntityTable<LeadRecord, 'id'>;
  quotes!: EntityTable<QuoteRecord, 'id'>;
  invoices!: EntityTable<InvoiceRecord, 'id'>;
  templates!: EntityTable<TemplateRecord, 'id'>;
  recentPayees!: EntityTable<RecentPayeeRecord, 'id'>;

  constructor() {
    super(DB_NAME);
    this.version(DB_VERSION)
      .stores({
        defaults: 'key',
        leads: '++id, createdAt',
        quotes: '++id, createdAt',
        invoices: '++id, createdAt',
        templates: '++id, createdAt',
        recentPayees: '++id, vpa, lastUsedAt',
      })
      .upgrade(() => upgrade());
  }
}

export function upgrade(): void {
  // v1 initial schema — future migrations go here without wiping user data.
}

export const db = new SalesToolsDB();

export async function getBusinessDefaults(): Promise<BusinessDefaults> {
  const existing = await db.defaults.get(BUSINESS_DEFAULTS_KEY);
  return existing ?? { key: BUSINESS_DEFAULTS_KEY };
}

export async function saveBusinessDefaults(
  values: Omit<BusinessDefaults, 'key' | 'updatedAt'>
): Promise<BusinessDefaults> {
  const next: BusinessDefaults = {
    key: BUSINESS_DEFAULTS_KEY,
    businessName: values.businessName?.trim() ?? '',
    phone: values.phone?.trim() ?? '',
    vpa: values.vpa?.trim() ?? '',
    gstin: values.gstin?.trim() ?? '',
    address: values.address?.trim() ?? '',
    updatedAt: new Date().toISOString(),
  };
  await db.defaults.put(next);
  return next;
}

/**
 * Auto-capture reusable business fields silently on this device.
 * Only populates fields that are currently empty so existing user-saved
 * profile values are never overwritten.
 */
export async function captureDefaults(
  partial: Partial<Omit<BusinessDefaults, 'key' | 'updatedAt'>>
): Promise<boolean> {
  const existing = await getBusinessDefaults();
  const next: BusinessDefaults = { ...existing, key: BUSINESS_DEFAULTS_KEY };
  let changed = false;

  const fields: Array<keyof Omit<BusinessDefaults, 'key' | 'updatedAt'>> = [
    'businessName',
    'phone',
    'vpa',
    'gstin',
    'address',
  ];

  for (const field of fields) {
    const incoming = partial[field]?.trim();
    const current = existing[field]?.trim();
    if (incoming && !current) {
      next[field] = incoming;
      changed = true;
    }
  }

  if (changed) {
    next.updatedAt = new Date().toISOString();
    await db.defaults.put(next);
  }

  return changed;
}

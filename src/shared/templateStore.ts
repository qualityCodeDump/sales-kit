import { db, type TemplateRecord } from '../storage/schema';
import {
  BUILTIN_TEMPLATES,
  TEMPLATE_CATEGORIES,
  type BuiltinTemplate,
  type TemplateCategory,
} from './builtinTemplates';
import { applyTemplateVars, extractTemplateVars, type TemplateVars } from './templateVars';

export {
  BUILTIN_TEMPLATES,
  TEMPLATE_CATEGORIES,
  applyTemplateVars,
  extractTemplateVars,
  type BuiltinTemplate,
  type TemplateCategory,
  type TemplateVars,
};

export type TemplatesLang = 'en' | 'hi';
export const TEMPLATES_LANG_KEY = 'prefs.templatesLang';
export const TEMPLATE_NAME_MAX = 60;

export interface CustomTemplate {
  id: number;
  kind: 'custom';
  name: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export type AnyTemplate = BuiltinTemplate | CustomTemplate;

export interface CustomTemplateInput {
  name: string;
  body: string;
}

export interface CustomTemplateRepo {
  toArray: () => Promise<TemplateRecord[]>;
  get: (id: number) => Promise<TemplateRecord | undefined>;
  add: (record: TemplateRecord) => Promise<number>;
  put: (record: TemplateRecord) => Promise<number>;
  delete: (id: number) => Promise<void>;
}

const dexieRepo: CustomTemplateRepo = {
  toArray: () => db.templates.toArray(),
  get: (id) => db.templates.get(id),
  add: async (record) => {
    const id = await db.templates.add(record);
    return Number(id);
  },
  put: async (record) => {
    const id = await db.templates.put(record);
    return Number(id);
  },
  delete: (id) => db.templates.delete(id),
};

function toCustomTemplate(row: TemplateRecord): CustomTemplate | null {
  if (typeof row.id !== 'number') return null;
  const name = row.name?.trim() ?? '';
  const body = row.body?.trim() ?? '';
  if (!name || !body) return null;
  return {
    id: row.id,
    kind: 'custom',
    name,
    body,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt ?? row.createdAt,
  };
}

function sortBuiltinsById(items: BuiltinTemplate[]): BuiltinTemplate[] {
  return [...items].sort((a, b) => a.id.localeCompare(b.id));
}

function sortCustomByUpdatedDesc(items: CustomTemplate[]): CustomTemplate[] {
  return [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getTemplatesLang(): TemplatesLang {
  try {
    const raw = window.localStorage.getItem(TEMPLATES_LANG_KEY);
    return raw === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function setTemplatesLang(lang: TemplatesLang): void {
  try {
    window.localStorage.setItem(TEMPLATES_LANG_KEY, lang);
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export async function listCustomTemplates(
  repo: CustomTemplateRepo = dexieRepo
): Promise<CustomTemplate[]> {
  const rows = await repo.toArray();
  const parsed: CustomTemplate[] = [];
  for (const row of rows) {
    const item = toCustomTemplate(row);
    if (item) parsed.push(item);
  }
  return sortCustomByUpdatedDesc(parsed);
}

export async function getAllTemplates(
  repo: CustomTemplateRepo = dexieRepo
): Promise<AnyTemplate[]> {
  const custom = await listCustomTemplates(repo);
  return [...sortBuiltinsById(BUILTIN_TEMPLATES), ...custom];
}

export async function createCustomTemplate(
  input: CustomTemplateInput,
  repo: CustomTemplateRepo = dexieRepo
): Promise<CustomTemplate> {
  const name = input.name.trim().slice(0, TEMPLATE_NAME_MAX);
  const body = input.body.trim();
  if (!name || !body) {
    throw new Error('Template name and body are required.');
  }
  const now = new Date().toISOString();
  const id = await repo.add({
    name,
    body,
    createdAt: now,
    updatedAt: now,
  });
  return {
    id,
    kind: 'custom',
    name,
    body,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateCustomTemplate(
  id: number,
  input: CustomTemplateInput,
  repo: CustomTemplateRepo = dexieRepo
): Promise<CustomTemplate | null> {
  const existing = await repo.get(id);
  if (!existing) return null;
  const name = input.name.trim().slice(0, TEMPLATE_NAME_MAX);
  const body = input.body.trim();
  if (!name || !body) {
    throw new Error('Template name and body are required.');
  }
  const updatedAt = new Date().toISOString();
  const record: TemplateRecord = {
    id,
    name,
    body,
    createdAt: existing.createdAt,
    updatedAt,
  };
  await repo.put(record);
  return {
    id,
    kind: 'custom',
    name,
    body,
    createdAt: existing.createdAt,
    updatedAt,
  };
}

export async function deleteCustomTemplate(
  id: number,
  repo: CustomTemplateRepo = dexieRepo
): Promise<CustomTemplate | null> {
  const existing = await repo.get(id);
  const snapshot = existing ? toCustomTemplate(existing) : null;
  await repo.delete(id);
  return snapshot;
}

export async function restoreCustomTemplate(
  template: CustomTemplate,
  repo: CustomTemplateRepo = dexieRepo
): Promise<CustomTemplate> {
  const record: TemplateRecord = {
    id: template.id,
    name: template.name,
    body: template.body,
    createdAt: template.createdAt,
    updatedAt: template.updatedAt,
  };
  await repo.put(record);
  return template;
}

export function getTemplateDisplayBody(template: AnyTemplate, lang: TemplatesLang): string {
  if (template.kind === 'custom') return template.body;
  return lang === 'hi' ? template.body_hi : template.body_en;
}

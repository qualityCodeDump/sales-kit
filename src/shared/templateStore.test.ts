import { describe, expect, it } from 'vitest';
import type { TemplateRecord } from '../storage/schema';
import {
  BUILTIN_TEMPLATES,
  TEMPLATE_CATEGORIES,
  applyTemplateVars,
  createCustomTemplate,
  deleteCustomTemplate,
  extractTemplateVars,
  getAllTemplates,
  restoreCustomTemplate,
  updateCustomTemplate,
  type CustomTemplateRepo,
} from './templateStore';

function createMemoryRepo(): CustomTemplateRepo {
  const rows = new Map<number, TemplateRecord>();
  let nextId = 1;
  return {
    toArray: async () => Array.from(rows.values()),
    get: async (id) => rows.get(id),
    add: async (record) => {
      const id = nextId++;
      rows.set(id, { ...record, id });
      return id;
    },
    put: async (record) => {
      const id = record.id ?? nextId++;
      rows.set(id, { ...record, id });
      return id;
    },
    delete: async (id) => {
      rows.delete(id);
    },
  };
}

describe('applyTemplateVars', () => {
  it('replaces provided name variable', () => {
    expect(applyTemplateVars('Hi {name}', { name: 'Ram' })).toBe('Hi Ram');
  });

  it('replaces multiple variables', () => {
    expect(
      applyTemplateVars('Hi {name}, from {company}', {
        name: 'Ram',
        company: 'Ram & Sons',
      })
    ).toBe('Hi Ram, from Ram & Sons');
  });

  it('leaves missing variables as literal tokens', () => {
    expect(applyTemplateVars('Hi {name}', {})).toBe('Hi {name}');
  });

  it('replaces amount variable cleanly', () => {
    expect(applyTemplateVars('{amount} total', { amount: '100.00' })).toBe('100.00 total');
  });

  it('leaves plain strings without variables unchanged', () => {
    expect(applyTemplateVars('No vars', { name: 'x' })).toBe('No vars');
  });

  it('replaces provided tokens and leaves missing ones literal in built-in style text', () => {
    expect(
      applyTemplateVars('Hi {name}, order {order_id} confirmed.', { order_id: 'ORD-101' })
    ).toBe('Hi {name}, order ORD-101 confirmed.');
  });
});

describe('BUILTIN_TEMPLATES', () => {
  it('contains exactly 30 templates with unique builtin-01..builtin-30 ids', () => {
    expect(BUILTIN_TEMPLATES).toHaveLength(30);
    const ids = new Set(BUILTIN_TEMPLATES.map((tpl) => tpl.id));
    expect(ids.size).toBe(30);
    for (let i = 1; i <= 30; i += 1) {
      const expected = `builtin-${String(i).padStart(2, '0')}`;
      expect(ids.has(expected)).toBe(true);
    }
  });

  it('has non-empty name, category, body_en, body_hi and allowed categories', () => {
    const allowed = new Set<string>(TEMPLATE_CATEGORIES);
    for (const tpl of BUILTIN_TEMPLATES) {
      expect(tpl.name.trim().length).toBeGreaterThan(0);
      expect(allowed.has(tpl.category)).toBe(true);
      expect(tpl.body_en.trim().length).toBeGreaterThan(0);
      expect(tpl.body_hi.trim().length).toBeGreaterThan(0);
      // No Button:/Buttons:/CTA: lines or unnormalized double braces
      expect(tpl.body_en).not.toMatch(/^(Button|Buttons|CTA):/m);
      expect(tpl.body_hi).not.toMatch(/^(Button|Buttons|CTA):/m);
      expect(tpl.body_en).not.toContain('{{');
      expect(tpl.body_hi).not.toContain('{{');
      // Identical variable token sets across English and Hindi
      const enVars = extractTemplateVars(tpl.body_en).sort();
      const hiVars = extractTemplateVars(tpl.body_hi).sort();
      expect(hiVars).toEqual(enVars);
    }
  });
});

describe('custom template CRUD round trip', () => {
  it('creates, reads, updates, deletes, and restores custom templates', async () => {
    const repo = createMemoryRepo();

    const created = await createCustomTemplate(
      { name: 'Follow-up', body: 'Hi {name}, checking in from {company}.' },
      repo
    );
    expect(created.id).toBe(1);
    expect(created.kind).toBe('custom');

    const afterCreate = await getAllTemplates(repo);
    expect(afterCreate).toHaveLength(31);
    const firstCustom = afterCreate.find((tpl) => tpl.kind === 'custom');
    expect(firstCustom?.name).toBe('Follow-up');

    await new Promise((resolve) => setTimeout(resolve, 5));
    const updated = await updateCustomTemplate(
      created.id,
      { name: 'Follow-up v2', body: 'Hello {name}, total is ₹{amount}.' },
      repo
    );
    expect(updated?.name).toBe('Follow-up v2');
    expect(updated).not.toBeNull();
    if (updated) {
      expect(updated.updatedAt >= created.updatedAt).toBe(true);
    }

    const deleted = await deleteCustomTemplate(created.id, repo);
    expect(deleted?.id).toBe(created.id);
    const afterDelete = await getAllTemplates(repo);
    expect(afterDelete).toHaveLength(30);

    if (deleted) {
      await restoreCustomTemplate(deleted, repo);
    }
    const afterRestore = await getAllTemplates(repo);
    expect(afterRestore).toHaveLength(31);
  });
});

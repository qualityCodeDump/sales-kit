import { describe, expect, it } from 'vitest';
import {
  planAppendRecords,
  planDefaultsMerge,
  planRecentPayeesMerge,
  planTemplateImports,
} from './backupMerge';

describe('planDefaultsMerge', () => {
  it('replaces local non-empty values when backup provides non-empty values (restore semantics)', () => {
    const existing = {
      key: 'business' as const,
      businessName: 'Y',
      phone: '+91 90000 00000',
      vpa: 'local@bank',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    const incoming = {
      key: 'business' as const,
      businessName: 'X',
      phone: '',
      address: 'Mumbai',
      updatedAt: '2026-02-01T00:00:00.000Z',
    };

    const merged = planDefaultsMerge(existing, incoming);
    expect(merged).not.toBeNull();
    expect(merged?.businessName).toBe('X');
    expect(merged?.phone).toBe('+91 90000 00000');
    expect(merged?.vpa).toBe('local@bank');
    expect(merged?.address).toBe('Mumbai');
  });

  it('leaves local untouched when backup fields are empty or missing', () => {
    const existing = {
      key: 'business' as const,
      businessName: 'Local Co',
      phone: '9999999999',
      vpa: 'a@b',
      updatedAt: '2026-01-01T00:00:00.000Z',
    };
    const incoming = {
      key: 'business' as const,
      businessName: '   ',
      phone: '',
      updatedAt: '2026-02-01T00:00:00.000Z',
    };
    expect(planDefaultsMerge(existing, incoming)).toBeNull();
  });
});

describe('planTemplateImports', () => {
  it('matches by createdAt, replaces when newer updatedAt wins, keeps existing when older, and adds unmatched', () => {
    const existing = [
      {
        id: 1,
        name: 'Old Name',
        body: 'Old Body',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-02T00:00:00.000Z',
      },
      {
        id: 2,
        name: 'Newer Local',
        body: 'Keep Me',
        createdAt: '2026-01-05T00:00:00.000Z',
        updatedAt: '2026-01-10T00:00:00.000Z',
      },
    ];
    const incoming = [
      {
        id: 10,
        name: 'Newer Backup',
        body: 'Updated Body',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-08T00:00:00.000Z',
      },
      {
        id: 2,
        name: 'Older Backup',
        body: 'Ignore Me',
        createdAt: '2026-01-05T00:00:00.000Z',
        updatedAt: '2026-01-06T00:00:00.000Z',
      },
      {
        id: 1,
        name: 'Brand New',
        body: 'Added Row',
        createdAt: '2026-02-01T00:00:00.000Z',
        updatedAt: '2026-02-01T00:00:00.000Z',
      },
    ];

    const plan = planTemplateImports(existing, incoming);
    expect(plan.toDeleteIds).toEqual([1]);
    expect(plan.toAdd).toHaveLength(2);
    expect(plan.toAdd.map((r) => r.name)).toEqual(['Newer Backup', 'Brand New']);
    expect(plan.toAdd.every((r) => !('id' in r))).toBe(true);
  });
});

describe('planRecentPayeesMerge', () => {
  it('dedupes by lowercase vpa, keeps newer lastUsedAt, strips ids, and caps at 5', () => {
    const existing = [
      { id: 1, vpa: 'Alpha@Bank', name: 'Old Alpha', lastUsedAt: '2026-01-01T00:00:00.000Z' },
      { id: 2, vpa: 'b@bank', name: 'B', lastUsedAt: '2026-01-05T00:00:00.000Z' },
      { id: 3, vpa: 'c@bank', name: 'C', lastUsedAt: '2026-01-04T00:00:00.000Z' },
      { id: 4, vpa: 'd@bank', name: 'D', lastUsedAt: '2026-01-03T00:00:00.000Z' },
      { id: 5, vpa: 'e@bank', name: 'E', lastUsedAt: '2026-01-02T00:00:00.000Z' },
    ];
    const incoming = [
      { id: 1, vpa: 'alpha@bank', name: 'New Alpha', lastUsedAt: '2026-01-10T00:00:00.000Z' },
      { id: 2, vpa: 'b@bank', name: 'Old B', lastUsedAt: '2026-01-01T00:00:00.000Z' },
      { id: 6, vpa: 'f@bank', name: 'F', lastUsedAt: '2026-01-09T00:00:00.000Z' },
    ];

    const plan = planRecentPayeesMerge(existing, incoming);
    expect(plan.toAdd).toHaveLength(2);
    expect(plan.toAdd.map((r) => r.name)).toEqual(['New Alpha', 'F']);
    expect(plan.toAdd.every((r) => !('id' in r))).toBe(true);
    // id=1 superseded by newer alpha@bank; id=5 evicted as oldest beyond cap 5
    expect(plan.toDeleteIds.sort()).toEqual([1, 5]);
  });
});

describe('planAppendRecords', () => {
  it('strips colliding ids and skips exact duplicate rows', () => {
    const existing = [{ id: 1, name: 'Lead A', updatedAt: '2026-01-01' }];
    const incoming = [
      { id: 1, name: 'Lead A', updatedAt: '2026-01-01' },
      { id: 1, name: 'Lead B', updatedAt: '2026-01-02' },
    ];

    const toAdd = planAppendRecords(existing, incoming);
    expect(toAdd).toEqual([{ name: 'Lead B', updatedAt: '2026-01-02' }]);
    expect('id' in toAdd[0]).toBe(false);
  });
});

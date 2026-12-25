import { describe, expect, it } from 'vitest';
import { renderQrSvg } from '../../shared/qrHelpers';
import {
  buildVCard,
  escapeVcardValue,
  fromVcardPrefillFields,
  normalizeTel,
  normalizeWebsite,
  parseVcardFields,
  sanitizeFilename,
  splitName,
  toVcardPrefillFields,
} from './vcard';

describe('splitName', () => {
  it('handles single-word, two-word, and multi-word names with space collapsing', () => {
    expect(splitName('Ram')).toEqual({ first: 'Ram', last: '' });
    expect(splitName('Ram Kumar')).toEqual({ first: 'Ram', last: 'Kumar' });
    expect(splitName('  Ram   Mohan   Kumar  ')).toEqual({ first: 'Ram Mohan', last: 'Kumar' });
    expect(() => splitName('   ')).toThrow();
  });
});

describe('escapeVcardValue', () => {
  it('escapes backslash first, then newlines, comma, and semicolon', () => {
    expect(escapeVcardValue('a\\b,c;d\ne')).toBe('a\\\\b\\,c\\;d\\ne');
    expect(escapeVcardValue('line1\r\nline2')).toBe('line1\\nline2');
  });
});

describe('normalizeTel & normalizeWebsite & sanitizeFilename', () => {
  it('strips non-digits and enforces 3-15 digit length', () => {
    expect(normalizeTel('+91 98765 43210')).toBe('919876543210');
    expect(normalizeTel('12')).toBeNull();
    expect(normalizeTel('1234567890123456')).toBeNull();
  });

  it('prepends https:// when scheme absent and rejects invalid URLs', () => {
    expect(normalizeWebsite('example.com')).toBe('https://example.com');
    expect(normalizeWebsite('http://example.com')).toBe('http://example.com');
    expect(normalizeWebsite('not a url')).toBeNull();
  });

  it('sanitizes filenames to lowercase hyphenated slugs', () => {
    expect(sanitizeFilename('Ram & Sons')).toBe('ram-sons');
    expect(sanitizeFilename('Ram/Sita')).toBe('ram-sita');
    expect(sanitizeFilename('   !!!   ')).toBe('contact');
  });
});

describe('buildVCard', () => {
  it('builds minimal vCard with CRLF line endings and no empty optional lines', () => {
    const vcard = buildVCard({ name: 'Ram' });
    expect(vcard).toBe('BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Ram\r\nN:;Ram;;;\r\nEND:VCARD\r\n');
    expect(vcard.endsWith('\r\n')).toBe(true);
    // Assert zero unpaired \n characters
    expect(vcard.replace(/\r\n/g, '')).not.toContain('\n');
  });

  it('splits two-word name and escapes org commas/semicolons', () => {
    const twoWord = buildVCard({ name: 'Ram Kumar' });
    expect(twoWord).toContain('FN:Ram Kumar\r\n');
    expect(twoWord).toContain('N:Kumar;Ram;;;\r\n');

    const escaped = buildVCard({ name: 'Ram', org: 'Ram & Sons, Pvt; Ltd' });
    expect(escaped).toContain('ORG:Ram & Sons\\, Pvt\\; Ltd\r\n');
  });

  it('emits full vCard in exact RFC line order with CRLF only', () => {
    const full = buildVCard({
      name: 'Ram Mohan Kumar',
      org: 'Acme India',
      title: 'Sales Lead',
      phone: '+91 98765 43210',
      email: 'ram@acme.in',
      website: 'example.com',
      address: '12 MG Road\nBengaluru',
      note: 'VIP, call; morning',
    });
    expect(full).toBe(
      [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'FN:Ram Mohan Kumar',
        'N:Kumar;Ram Mohan;;;',
        'ORG:Acme India',
        'TITLE:Sales Lead',
        'TEL;TYPE=CELL:919876543210',
        'EMAIL:ram@acme.in',
        'URL:https://example.com',
        'ADR;TYPE=WORK:;;12 MG Road\\nBengaluru;;;;',
        'NOTE:VIP\\, call\\; morning',
        'END:VCARD',
      ].join('\r\n') + '\r\n'
    );
    expect(full.replace(/\r\n/g, '')).not.toContain('\n');
  });

  it('rejects invalid non-empty optional fields', () => {
    expect(() => buildVCard({ name: 'Ram', email: 'bad-email' })).toThrow();
    expect(() => buildVCard({ name: 'Ram', phone: '12' })).toThrow();
    expect(() => buildVCard({ name: 'Ram', website: 'bad url' })).toThrow();
  });
});

describe('parseVcardFields fallback', () => {
  it('parses legacy vCard lines including escaped characters', () => {
    const vcard = buildVCard({
      name: 'Ram Kapoor',
      org: 'Ram & Sons, Pvt; Ltd',
      title: 'CEO',
      phone: '+91 98765 43210',
      email: 'ram@sons.in',
      website: 'example.com',
      address: '12 MG Road\nBengaluru',
      note: 'VIP, call; morning',
    });
    expect(parseVcardFields(vcard, 'Fallback')).toEqual({
      name: 'Ram Kapoor',
      company: 'Ram & Sons, Pvt; Ltd',
      title: 'CEO',
      phone: '919876543210',
      email: 'ram@sons.in',
      website: 'https://example.com',
      address: '12 MG Road\nBengaluru',
      note: 'VIP, call; morning',
    });
  });

  it('falls back to label when FN is missing or input is malformed', () => {
    expect(parseVcardFields('INVALID', 'Ram Kapoor').name).toBe('Ram Kapoor');
  });
});

describe('business card prefill helpers', () => {
  it('trims all 8 fields and fills empty strings for omitted optionals', () => {
    expect(
      toVcardPrefillFields({
        name: '  Ram Kapoor  ',
        org: ' Acme ',
        phone: ' +91 98765 43210 ',
        email: '  ',
      })
    ).toEqual({
      name: 'Ram Kapoor',
      company: 'Acme',
      title: '',
      phone: '+91 98765 43210',
      email: '',
      website: '',
      address: '',
      note: '',
    });
  });

  it('extracts all 8 fields from valid prefill state and rejects non-objects', () => {
    expect(
      fromVcardPrefillFields({
        name: 'Ram Kapoor',
        company: 'Acme',
        title: 'CEO',
        phone: '+91 98765 43210',
        email: 'ram@acme.in',
        website: 'example.com',
        address: 'Bengaluru',
        note: 'VIP',
      })
    ).toEqual({
      name: 'Ram Kapoor',
      org: 'Acme',
      title: 'CEO',
      phone: '+91 98765 43210',
      email: 'ram@acme.in',
      website: 'example.com',
      address: 'Bengaluru',
      note: 'VIP',
    });

    // Missing/non-string keys become '' so stale fields clear
    expect(fromVcardPrefillFields({ name: 'Ram', company: 123 })).toEqual({
      name: 'Ram',
      org: '',
      title: '',
      phone: '',
      email: '',
      website: '',
      address: '',
      note: '',
    });

    expect(fromVcardPrefillFields(null)).toBeNull();
    expect(fromVcardPrefillFields(undefined)).toBeNull();
    expect(fromVcardPrefillFields('Ram')).toBeNull();
    expect(fromVcardPrefillFields(['Ram'])).toBeNull();
  });
});

describe('QRCanvas smoke test', () => {
  it('renders non-empty SVG output for a sample vCard string', async () => {
    const sample = buildVCard({ name: 'Ram Kumar', phone: '+91 98765 43210' });
    const svg = await renderQrSvg(sample, { size: 240 });
    expect(svg.length).toBeGreaterThan(50);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });
});

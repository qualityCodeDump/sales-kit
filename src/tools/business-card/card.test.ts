import { describe, expect, it } from 'vitest';
import { buildVCard } from '../vcard/vcard';
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  buildCardVcard,
  computeCardLayout,
  formatCardContactLines,
  sanitizeCardFilename,
  splitCardNameLines,
} from './card';

describe('splitCardNameLines', () => {
  it('uppercases and stacks two-word names onto two lines with no ellipsis', () => {
    const lines = splitCardNameLines('Ram Kapoor');
    expect(lines).toEqual(['RAM', 'KAPOOR']);
    expect(lines.join(' ')).not.toContain('...');
  });

  it('handles single-word, multi-word, and whitespace-padded names (max 2 lines)', () => {
    expect(splitCardNameLines('Ram')).toEqual(['RAM']);
    const multi = splitCardNameLines('  Ram   Mohan   Kumar  ');
    expect(multi).toEqual(['RAM MOHAN', 'KUMAR']);
    expect(multi.length).toBeLessThanOrEqual(2);
    expect(splitCardNameLines('   ')).toEqual([]);
  });
});

describe('formatCardContactLines', () => {
  it('formats P. / M. / address prefixes and omits blank fields', () => {
    expect(
      formatCardContactLines({
        phone: '+91 98765 43210',
        email: 'ram@company.com',
        address: 'Bengaluru, India',
      })
    ).toEqual(['P. +91 98765 43210', 'M. ram@company.com', 'Bengaluru, India']);

    expect(formatCardContactLines({ phone: '  ', email: 'a@b.com', address: '' })).toEqual([
      'M. a@b.com',
    ]);
    expect(formatCardContactLines({})).toEqual([]);
  });
});

describe('computeCardLayout bounds', () => {
  it('keeps QR box <= 300px and QR + brackets fully inside 1600x1000 with margin', () => {
    const layout = computeCardLayout({
      name: 'Ram Kapoor',
      title: 'CEO',
      phone: '+91 98765 43210',
      email: 'ram@company.com',
      address: 'Bengaluru, India',
    });

    expect(layout.qr.size).toBeLessThanOrEqual(300);
    expect(layout.qr.size).toBeGreaterThanOrEqual(240);
    expect(layout.qr.bracketX).toBeGreaterThanOrEqual(80);
    expect(layout.qr.bracketY).toBeGreaterThanOrEqual(80);
    expect(layout.qr.bracketX + layout.qr.bracketSize).toBeLessThanOrEqual(CARD_WIDTH - 80);
    expect(layout.qr.bracketY + layout.qr.bracketSize).toBeLessThanOrEqual(CARD_HEIGHT - 80);
  });

  it('keeps contact lines inside bounds, omits blanks, and excludes company', () => {
    const layout = computeCardLayout({
      name: 'Ram Kapoor',
      org: 'Hidden Co',
      title: 'CEO',
      phone: '+91 98765 43210',
      email: 'ram@company.com',
      address: '12 MG Road, Bengaluru, India',
    });

    expect(layout.contact.lines).toHaveLength(3);
    expect(layout.contact.lines.map((l) => l.text)).toEqual([
      'P. +91 98765 43210',
      'M. ram@company.com',
      '12 MG Road, Bengaluru, India',
    ]);
    expect(layout.contact.lines.some((l) => l.text.includes('Hidden Co'))).toBe(false);

    for (const line of layout.contact.lines) {
      expect(line.x).toBeLessThanOrEqual(CARD_WIDTH - 80);
      expect(line.y).toBeGreaterThan(layout.qr.bracketY + layout.qr.bracketSize);
      expect(line.y).toBeLessThanOrEqual(CARD_HEIGHT - 60);
    }

    const emptyContact = computeCardLayout({ name: 'Ram Kapoor' });
    expect(emptyContact.contact.lines).toEqual([]);
    expect(emptyContact.title).toBeNull();
  });

  it('produces max 2 uppercase name lines with trailing period and no ellipsis', () => {
    const layout = computeCardLayout({ name: 'Ram Mohan Kapoor' });
    expect(layout.name.lines).toHaveLength(2);
    expect(layout.name.lines.map((l) => l.text)).toEqual(['RAM MOHAN', 'KAPOOR.']);
    expect(layout.name.lines.every((l) => !l.text.includes('...'))).toBe(true);
  });
});

describe('buildCardVcard & sanitizeCardFilename & dimensions', () => {
  it('produces a byte-identical QR payload to buildVCard', () => {
    const sampleFields = {
      name: 'Ram Kapoor',
      org: 'Acme Corp',
      title: 'Sales Manager',
      phone: '+91 98765 43210',
      email: 'ram@company.com',
      website: 'example.com',
      address: 'Bengaluru, India',
      note: 'VIP contact',
    };
    expect(buildCardVcard(sampleFields)).toBe(buildVCard(sampleFields));
  });

  it('sanitizes card PNG filenames safely', () => {
    expect(sanitizeCardFilename('Ram Kapoor')).toBe('ram-kapoor-card.png');
    expect(sanitizeCardFilename('Ram & Sons / India')).toBe('ram-sons-india-card.png');
  });

  it('pins card PNG dimensions to 1600x1000', () => {
    expect(CARD_WIDTH).toBe(1600);
    expect(CARD_HEIGHT).toBe(1000);
  });
});

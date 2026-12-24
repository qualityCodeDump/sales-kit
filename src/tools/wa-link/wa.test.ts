import { describe, expect, it } from 'vitest';
import { applyTemplateVars, buildWaLink, normalizePhone } from './wa';

describe('normalizePhone', () => {
  it('strips spaces/dashes and prepends 91 when no + present for 10-digit numbers', () => {
    expect(normalizePhone('98765 43210')).toBe('919876543210');
    expect(normalizePhone('98765-43210')).toBe('919876543210');
  });

  it('preserves leading + international numbers without double-prefixing', () => {
    expect(normalizePhone('+919876543210')).toBe('919876543210');
    expect(normalizePhone('+1 (415) 555-0100')).toBe('14155550100');
  });

  it('rejects too-short and too-long numbers', () => {
    expect(normalizePhone('123')).toBeNull();
    expect(normalizePhone('')).toBeNull();
    expect(normalizePhone('1234567890123456')).toBeNull();
  });
});

describe('buildWaLink', () => {
  it('builds wa.me link without ?text= when message is blank', () => {
    expect(buildWaLink({ digits: '9876543210', message: '' })).toBe('https://wa.me/919876543210');
    expect(buildWaLink({ digits: '9876543210', message: '   ' }).includes('?text=')).toBe(false);
  });

  it('builds wa.me link with encoded message when message is provided', () => {
    expect(buildWaLink({ digits: '919876543210', message: 'Hi' })).toBe(
      'https://wa.me/919876543210?text=Hi'
    );
  });

  it('encodes spaces, &, and # with encodeURIComponent', () => {
    const url = buildWaLink({
      digits: '919876543210',
      message: 'Hello & hi #1',
    });
    expect(url).toBe('https://wa.me/919876543210?text=Hello%20%26%20hi%20%231');
  });
});

describe('applyTemplateVars', () => {
  it('replaces {name}, {company}, {amount} placeholders when provided', () => {
    expect(
      applyTemplateVars('Hi {name} from {company}, total is {amount}.', {
        name: 'Asha',
        company: 'Acme',
        amount: '₹500',
      })
    ).toBe('Hi Asha from Acme, total is ₹500.');
  });
});

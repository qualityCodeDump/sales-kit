import { describe, expect, it } from 'vitest';
import { applyTemplateVars, buildWaLink, normalizePhone, normalizeWaPhone } from './wa';

describe('normalizeWaPhone', () => {
  it('handles India national, already-prefixed, and leading-0 numbers without double-prefixing', () => {
    expect(normalizeWaPhone('9876543210', '91')).toBe('919876543210');
    expect(normalizeWaPhone('919876543210', '91')).toBe('919876543210');
    expect(normalizeWaPhone('98765 43210', '91')).toBe('919876543210');
    expect(normalizeWaPhone('98765-43210', '91')).toBe('919876543210');
    expect(normalizeWaPhone('09876543210', '91')).toBe('919876543210');
    expect(normalizePhone('98765 43210')).toBe('919876543210');
  });

  it('handles UAE, SG, AU, and UK national lengths and trunk zeros', () => {
    expect(normalizeWaPhone('0501234567', '971')).toBe('971501234567');
    expect(normalizeWaPhone('12345678', '971')).toBe('97112345678');
    expect(normalizeWaPhone('12345678', '65')).toBe('6512345678');
    expect(normalizeWaPhone('0412 345 678', '61')).toBe('61412345678');
    expect(normalizeWaPhone('07700 900123', '44')).toBe('447700900123');
    expect(normalizeWaPhone('4155550100', '1')).toBe('14155550100');
  });

  it('handles +, (0), and 00 international numbers without adding a country code', () => {
    expect(normalizeWaPhone('+919876543210', '91')).toBe('919876543210');
    expect(normalizeWaPhone('+44 (0) 20 7946 0958', '91')).toBe('442079460958');
    expect(normalizeWaPhone('+1 (415) 555-0100', '91')).toBe('14155550100');
    expect(normalizeWaPhone('+65 1234 5678', '91')).toBe('6512345678');
    expect(normalizeWaPhone('0065 1234 5678', '91')).toBe('6512345678');
    expect(normalizeWaPhone('00 44 7700 900123', '91')).toBe('447700900123');
  });

  it('enforces final 10–15 digit range and rejects empty/invalid inputs', () => {
    expect(normalizeWaPhone('', '91')).toBeNull();
    expect(normalizeWaPhone('   ', '91')).toBeNull();
    expect(normalizeWaPhone('123', '91')).toBeNull();
    expect(normalizeWaPhone('0000', '91')).toBeNull();
    expect(normalizeWaPhone('+123456789', '91')).toBeNull();
    expect(normalizeWaPhone('123456789', '91')).toBeNull();
    expect(normalizeWaPhone('1234567890123456', '91')).toBeNull();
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

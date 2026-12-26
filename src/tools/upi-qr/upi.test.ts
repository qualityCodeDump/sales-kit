import { describe, expect, it } from 'vitest';
import { renderQrSvg } from '../../shared/qrHelpers';
import {
  buildUpiLink,
  formatUpiAmount,
  isValidAmount,
  isValidPayeeName,
  isValidVpa,
  validateUpiForm,
} from './upi';

describe('UPI validation', () => {
  it('accepts valid VPAs and rejects invalid ones', () => {
    expect(isValidVpa('a@b')).toBe(true);
    expect(isValidVpa('name.last@bank')).toBe(true);
    expect(isValidVpa('shop_01-pay@okaxis')).toBe(true);

    expect(isValidVpa('a@')).toBe(false);
    expect(isValidVpa('@b')).toBe(false);
    expect(isValidVpa('a b@c')).toBe(false);
    expect(isValidVpa('')).toBe(false);
    expect(isValidVpa('   ')).toBe(false);
  });

  it('accepts positive amounts up to 2 decimals and rejects invalid ones', () => {
    expect(isValidAmount('10')).toBe(true);
    expect(isValidAmount('10.5')).toBe(true);
    expect(isValidAmount('999.99')).toBe(true);
    expect(isValidAmount(10)).toBe(true);

    expect(isValidAmount('0')).toBe(false);
    expect(isValidAmount('-1')).toBe(false);
    expect(isValidAmount('10.555')).toBe(false);
    expect(isValidAmount('')).toBe(false);
    expect(isValidAmount('abc')).toBe(false);
  });

  it('requires non-empty trimmed payee name', () => {
    expect(isValidPayeeName('Ram & Sons')).toBe(true);
    expect(isValidPayeeName('')).toBe(false);
    expect(isValidPayeeName('   ')).toBe(false);
    expect(validateUpiForm({ name: '   ', vpa: 'a@b', amount: '10' }).name).toBeTruthy();
  });

  it('serializes amounts to exactly 2 decimals', () => {
    expect(formatUpiAmount('10')).toBe('10.00');
    expect(formatUpiAmount('10.5')).toBe('10.50');
    expect(formatUpiAmount('999.99')).toBe('999.99');
    expect(formatUpiAmount(10)).toBe('10.00');
  });
});

describe('buildUpiLink', () => {
  it('produces exact param order with note: pa=&pn=&am=&cu=INR&tn=', () => {
    const link = buildUpiLink({
      vpa: 'merchant@okaxis',
      name: 'Ram Store',
      amount: '250.5',
      note: 'Invoice 42',
    });
    expect(link).toBe(
      'upi://pay?pa=merchant@okaxis&pn=Ram%20Store&am=250.50&cu=INR&tn=Invoice%2042'
    );
  });

  it('omits &tn= entirely when note is blank or whitespace', () => {
    const emptyNote = buildUpiLink({
      vpa: 'a@b',
      name: 'Shop',
      amount: '10',
      note: '',
    });
    const spaceNote = buildUpiLink({
      vpa: 'a@b',
      name: 'Shop',
      amount: '10.5',
      note: '   ',
    });

    expect(emptyNote).toBe('upi://pay?pa=a@b&pn=Shop&am=10.00&cu=INR');
    expect(emptyNote.endsWith('&')).toBe(false);
    expect(emptyNote.includes('tn=')).toBe(false);

    expect(spaceNote).toBe('upi://pay?pa=a@b&pn=Shop&am=10.50&cu=INR');
    expect(spaceNote.endsWith('&')).toBe(false);
    expect(spaceNote.includes('tn=')).toBe(false);
  });

  it('encodes special characters in pn and tn', () => {
    const link = buildUpiLink({
      vpa: 'ram@bank',
      name: 'Ram & Sons',
      amount: '999.99',
      note: 'Order #7 & tip',
    });
    expect(link).toContain('pn=Ram%20%26%20Sons');
    expect(link).toContain('tn=Order%20%237%20%26%20tip');
  });

  it('allows blank amount and omits &am= while keeping param order', () => {
    expect(validateUpiForm({ name: 'Ram', vpa: 'a@b', amount: '' }).amount).toBeUndefined();
    expect(validateUpiForm({ name: 'Ram', vpa: 'a@b', amount: '   ' }).amount).toBeUndefined();
    expect(validateUpiForm({ name: 'Ram', vpa: 'a@b', amount: '0' }).amount).toBeTruthy();
    expect(validateUpiForm({ name: 'Ram', vpa: 'a@b', amount: '12.345' }).amount).toBeTruthy();

    expect(formatUpiAmount('')).toBe('');
    const noNote = buildUpiLink({ vpa: 'a@b', name: 'Ram Store', amount: '' });
    expect(noNote).toBe('upi://pay?pa=a@b&pn=Ram%20Store&cu=INR');
    expect(noNote.includes('am=')).toBe(false);

    const withNote = buildUpiLink({ vpa: 'a@b', name: 'Ram Store', note: 'Tip' });
    expect(withNote).toBe('upi://pay?pa=a@b&pn=Ram%20Store&cu=INR&tn=Tip');
    expect(withNote.includes('am=')).toBe(false);
  });
});

describe('QRCanvas smoke test', () => {
  it('renders non-empty SVG output for a sample UPI link', async () => {
    const svg = await renderQrSvg('upi://pay?pa=a@b&pn=Ram&am=10.00&cu=INR', { size: 240 });
    expect(svg.length).toBeGreaterThan(50);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });
});

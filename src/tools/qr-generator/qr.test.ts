import { describe, expect, it } from 'vitest';
import { renderQrSvg } from '../../shared/qrHelpers';
import {
  buildMailtoPayload,
  buildTelPayload,
  buildTextPayload,
  buildUrlPayload,
  buildWifiPayload,
  escapeWifiField,
  formatRecentLabel,
} from './qr';

describe('buildTextPayload', () => {
  it('returns input text as-is including leading/trailing spaces', () => {
    expect(buildTextPayload('  Hello QR  ')).toBe('  Hello QR  ');
  });

  it('rejects empty or whitespace-only text', () => {
    expect(() => buildTextPayload('')).toThrow();
    expect(() => buildTextPayload('   \n\t  ')).toThrow();
  });
});

describe('buildUrlPayload', () => {
  it('prepends https:// when scheme is absent', () => {
    expect(buildUrlPayload('example.com')).toBe('https://example.com');
  });

  it('preserves http:// and https:// URLs as entered', () => {
    expect(buildUrlPayload('http://example.com/a')).toBe('http://example.com/a');
    expect(buildUrlPayload('https://sales-kit.app')).toBe('https://sales-kit.app');
  });

  it('rejects empty or invalid URLs', () => {
    expect(() => buildUrlPayload('')).toThrow();
    expect(() => buildUrlPayload('   ')).toThrow();
    expect(() => buildUrlPayload('not a url')).toThrow();
  });
});

describe('buildWifiPayload', () => {
  it('escapes semicolon, comma, colon, quote, and backslash (backslash first)', () => {
    expect(escapeWifiField('a\\b;c,d:e"f')).toBe('a\\\\b\\;c\\,d\\:e\\"f');
    expect(buildWifiPayload({ ssid: 'MyNet', password: 'p;ass', security: 'WPA' })).toBe(
      'WIFI:T:WPA;S:MyNet;P:p\\;ass;;'
    );
    expect(buildWifiPayload({ ssid: 'Net\\;1', password: 'x\\;y', security: 'WPA' })).toBe(
      'WIFI:T:WPA;S:Net\\\\\\;1;P:x\\\\\\;y;;'
    );
  });

  it('handles security None (nopass), blank password, and hidden flag', () => {
    expect(buildWifiPayload({ ssid: 'Guest', password: 'ignored', security: 'None' })).toBe(
      'WIFI:T:nopass;S:Guest;;'
    );
    expect(buildWifiPayload({ ssid: 'OpenWPA', password: '', security: 'WPA' })).toBe(
      'WIFI:T:WPA;S:OpenWPA;;'
    );
    expect(
      buildWifiPayload({ ssid: 'Secret', password: 'pass', security: 'WEP', hidden: true })
    ).toBe('WIFI:T:WEP;S:Secret;P:pass;H:true;;');
  });

  it('formats Wi-Fi recent label with SSID only (never password)', () => {
    const label = formatRecentLabel('wifi', 'MyHomeNet');
    expect(label).toBe('Wi-Fi: MyHomeNet');
    expect(label).not.toContain('WIFI:');
  });
});

describe('buildTelPayload', () => {
  it('strips all non-digits including + with no default country code', () => {
    expect(buildTelPayload('+91 98765 43210')).toBe('tel:919876543210');
    expect(buildTelPayload('98765 43210')).toBe('tel:9876543210');
    expect(buildTelPayload('1800-123')).toBe('tel:1800123');
  });

  it('rejects empty, <3 digits, or >15 digits', () => {
    expect(() => buildTelPayload('')).toThrow();
    expect(() => buildTelPayload('12')).toThrow();
    expect(() => buildTelPayload('1234567890123456')).toThrow();
  });
});

describe('buildMailtoPayload', () => {
  it('leaves @ literal and encodes subject/body with encodeURIComponent', () => {
    expect(buildMailtoPayload({ to: 'a@b.com', subject: 'Hi & bye' })).toBe(
      'mailto:a@b.com?subject=Hi%20%26%20bye'
    );
    expect(
      buildMailtoPayload({ to: 'sales@acme.in', subject: 'Quote #1', body: 'Hello world & team' })
    ).toBe('mailto:sales@acme.in?subject=Quote%20%231&body=Hello%20world%20%26%20team');
  });

  it('omits ? when subject and body are blank and rejects invalid email', () => {
    expect(buildMailtoPayload({ to: 'a@b.com' })).toBe('mailto:a@b.com');
    expect(buildMailtoPayload({ to: 'a@b.com', subject: '   ', body: '' })).toBe('mailto:a@b.com');
    expect(() => buildMailtoPayload({ to: '' })).toThrow();
    expect(() => buildMailtoPayload({ to: 'invalid-email' })).toThrow();
  });
});

describe('QRCanvas smoke test', () => {
  it('renders non-empty SVG output for a sample payload', async () => {
    const svg = await renderQrSvg('https://example.com', { size: 240 });
    expect(svg.length).toBeGreaterThan(50);
    expect(svg).toContain('<svg');
    expect(svg).toContain('</svg>');
  });
});

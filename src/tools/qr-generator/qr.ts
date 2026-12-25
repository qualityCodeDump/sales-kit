export type QrMode = 'text' | 'url' | 'wifi' | 'tel' | 'mailto';
export type WifiSecurity = 'WPA' | 'WEP' | 'None';
export type QrExportSize = 256 | 512 | 1024;

export const QR_MODES: Array<{ id: QrMode; label: string }> = [
  { id: 'text', label: 'Text' },
  { id: 'url', label: 'URL' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'tel', label: 'Phone' },
  { id: 'mailto', label: 'Email' },
];

export const QR_EXPORT_SIZES: QrExportSize[] = [256, 512, 1024];
export const DEFAULT_QR_EXPORT_SIZE: QrExportSize = 1024;

export interface WifiPayloadInput {
  ssid: string;
  password?: string;
  security: WifiSecurity;
  hidden?: boolean;
}

export interface MailtoPayloadInput {
  to: string;
  subject?: string;
  body?: string;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Escapes Wi-Fi QR special characters: backslash first, then `;`, `,`, `:`, `"`.
 */
export function escapeWifiField(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll(':', '\\:')
    .replaceAll('"', '\\"');
}

export function validateText(raw: string): ValidationResult {
  if (raw.trim().length === 0) {
    return { valid: false, error: 'Enter some text to encode.' };
  }
  return { valid: true };
}

/**
 * Preserves input text exactly as typed (no internal trim). Rejects whitespace-only.
 */
export function buildTextPayload(raw: string): string {
  const check = validateText(raw);
  if (!check.valid) throw new Error(check.error);
  return raw;
}

export function validateUrl(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter a website URL.' };
  }
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (/\s/.test(candidate)) {
    return { valid: false, error: 'URL cannot contain spaces.' };
  }
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return { valid: false, error: 'Enter a valid domain (e.g. example.com).' };
    }
    return { valid: true };
  } catch {
    return { valid: false, error: 'Enter a valid URL (e.g. example.com).' };
  }
}

export function buildUrlPayload(raw: string): string {
  const check = validateUrl(raw);
  if (!check.valid) throw new Error(check.error);
  const trimmed = raw.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function validateWifi(input: WifiPayloadInput): ValidationResult {
  if (input.ssid.trim().length === 0) {
    return { valid: false, error: 'Enter the Wi-Fi network name (SSID).' };
  }
  return { valid: true };
}

export function buildWifiPayload(input: WifiPayloadInput): string {
  const check = validateWifi(input);
  if (!check.valid) throw new Error(check.error);

  const ssid = escapeWifiField(input.ssid.trim());
  const securityToken = input.security === 'None' ? 'nopass' : input.security;
  const passPart =
    input.security !== 'None' && input.password && input.password.length > 0
      ? `P:${escapeWifiField(input.password)};`
      : '';
  const hiddenPart = input.hidden ? 'H:true;' : '';

  return `WIFI:T:${securityToken};S:${ssid};${passPart}${hiddenPart};`;
}

export function validateTel(raw: string): ValidationResult {
  if (raw.trim().length === 0) {
    return { valid: false, error: 'Enter a phone number.' };
  }
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 3 || digits.length > 15) {
    return { valid: false, error: 'Enter between 3 and 15 digits.' };
  }
  return { valid: true };
}

/**
 * Strips all non-digits (including `+`) with no country-code default.
 */
export function buildTelPayload(raw: string): string {
  const check = validateTel(raw);
  if (!check.valid) throw new Error(check.error);
  return `tel:${raw.replace(/\D/g, '')}`;
}

export function validateMailto(input: MailtoPayloadInput): ValidationResult {
  const to = input.to.trim();
  if (!to) {
    return { valid: false, error: 'Enter a recipient email address.' };
  }
  if (!to.includes('@')) {
    return { valid: false, error: 'Enter a valid email address with @.' };
  }
  return { valid: true };
}

export function buildMailtoPayload(input: MailtoPayloadInput): string {
  const check = validateMailto(input);
  if (!check.valid) throw new Error(check.error);

  const to = input.to.trim();
  const params: string[] = [];
  const subject = input.subject?.trim() ?? '';
  const body = input.body?.trim() ?? '';

  if (subject.length > 0) {
    params.push(`subject=${encodeURIComponent(subject)}`);
  }
  if (body.length > 0) {
    params.push(`body=${encodeURIComponent(body)}`);
  }

  return params.length > 0 ? `mailto:${to}?${params.join('&')}` : `mailto:${to}`;
}

export function formatRecentLabel(mode: QrMode, value: string): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  const short = clean.length > 26 ? `${clean.slice(0, 25)}…` : clean;
  if (mode === 'wifi') return `Wi-Fi: ${short}`;
  if (mode === 'url') return short.replace(/^https?:\/\//i, '');
  if (mode === 'tel') return `Tel: ${short}`;
  if (mode === 'mailto') return `Email: ${short}`;
  return short;
}

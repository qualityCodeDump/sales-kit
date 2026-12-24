export interface CountryOption {
  code: string;
  label: string;
}

export const COUNTRY_CODES: CountryOption[] = [
  { code: '91', label: 'IN +91' },
  { code: '1', label: 'US/CA +1' },
  { code: '44', label: 'UK +44' },
  { code: '971', label: 'UAE +971' },
  { code: '65', label: 'SG +65' },
  { code: '61', label: 'AU +61' },
];

export const DEFAULT_COUNTRY_CODE = '91';
export const MIN_PHONE_DIGITS = 10;
export const MAX_PHONE_DIGITS = 15;

export interface NormalizePhoneResult {
  valid: boolean;
  digits: string;
  error?: string;
}

/**
 * Normalizes a phone string to digits-only with country code for wa.me URLs:
 * - Strips spaces, dashes, parentheses, and other punctuation.
 * - Leading '+' uses the entered international digits as-is.
 * - Without '+', prepends defaultCountry when 10 local digits are entered.
 * - Valid range: 10–15 digits total.
 */
export function normalizePhone(
  raw: string,
  defaultCountry: string = DEFAULT_COUNTRY_CODE
): string | null {
  const result = validateWaPhone(raw, defaultCountry);
  return result.valid ? result.digits : null;
}

export function validateWaPhone(
  raw: string,
  defaultCountry: string = DEFAULT_COUNTRY_CODE
): NormalizePhoneResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, digits: '', error: 'Enter a phone number.' };
  }

  const hasPlus = trimmed.startsWith('+');
  const rawDigits = trimmed.replace(/\D/g, '');
  const cleanCountry = defaultCountry.replace(/\D/g, '') || DEFAULT_COUNTRY_CODE;

  if (!rawDigits) {
    return { valid: false, digits: '', error: 'Enter a valid phone number.' };
  }

  const digits = hasPlus
    ? rawDigits
    : rawDigits.length === 10
      ? `${cleanCountry}${rawDigits}`
      : rawDigits;

  if (digits.length < MIN_PHONE_DIGITS) {
    return {
      valid: false,
      digits,
      error: `Phone number is too short (need ${MIN_PHONE_DIGITS}–${MAX_PHONE_DIGITS} digits).`,
    };
  }

  if (digits.length > MAX_PHONE_DIGITS) {
    return {
      valid: false,
      digits,
      error: `Phone number is too long (max ${MAX_PHONE_DIGITS} digits).`,
    };
  }

  return { valid: true, digits };
}

export interface BuildWaLinkInput {
  digits: string;
  message?: string;
  defaultCountry?: string;
}

/**
 * Builds a wa.me click-to-chat URL.
 * - Omits `?text=` completely when message is blank/whitespace.
 * - URL-encodes message via `encodeURIComponent`.
 */
export function buildWaLink({
  digits,
  message = '',
  defaultCountry = DEFAULT_COUNTRY_CODE,
}: BuildWaLinkInput): string {
  const normalized = normalizePhone(digits, defaultCountry);
  if (!normalized) {
    throw new Error('Invalid phone number for WhatsApp link.');
  }

  const cleanMessage = message.trim();
  const base = `https://wa.me/${normalized}`;

  if (cleanMessage.length === 0) {
    return base;
  }

  return `${base}?text=${encodeURIComponent(cleanMessage)}`;
}

export interface TemplateMergeVars {
  name?: string;
  company?: string;
  amount?: string;
}

export function applyTemplateVars(template: string, vars: TemplateMergeVars): string {
  return template
    .replaceAll('{name}', vars.name?.trim() || '{name}')
    .replaceAll('{company}', vars.company?.trim() || '{company}')
    .replaceAll('{amount}', vars.amount?.trim() || '{amount}');
}

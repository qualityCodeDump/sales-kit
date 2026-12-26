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

const NATIONAL_LENGTHS_BY_COUNTRY: Record<string, number[]> = {
  '91': [10],
  '1': [10],
  '44': [10],
  '971': [8, 9],
  '65': [8],
  '61': [9],
};

export interface NormalizePhoneResult {
  valid: boolean;
  digits: string;
  error?: string;
}

/**
 * Normalizes a phone string to digits-only with country code for wa.me URLs:
 * 1. Starts with '+'  -> remove '(0)' and non-digits; add no country code.
 * 2. Starts with '00' -> remove leading '00' and non-digits; add no country code.
 * 3. Otherwise        -> remove non-digits and leading zeros; prepend selectedCountryDigits
 *                        ONLY if remaining length matches that country's national length.
 * Final result must be 10–15 digits.
 */
export function normalizeWaPhone(
  raw: string,
  selectedCountryDigits: string = DEFAULT_COUNTRY_CODE
): string | null {
  const result = validateWaPhone(raw, selectedCountryDigits);
  return result.valid ? result.digits : null;
}

export const normalizePhone = normalizeWaPhone;

export function validateWaPhone(
  raw: string,
  selectedCountryDigits: string = DEFAULT_COUNTRY_CODE
): NormalizePhoneResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, digits: '', error: 'Enter a phone number.' };
  }

  const cleanCountry = selectedCountryDigits.replace(/\D/g, '') || DEFAULT_COUNTRY_CODE;
  let digits = '';

  if (trimmed.startsWith('+')) {
    digits = trimmed.replace(/\(0\)/g, '').replace(/\D/g, '');
  } else if (trimmed.replace(/[ \-().]/g, '').startsWith('00')) {
    digits = trimmed.replace(/[ \-().]/g, '').slice(2).replace(/\D/g, '');
  } else {
    const localDigits = trimmed.replace(/\D/g, '').replace(/^0+/, '');
    if (!localDigits) {
      return { valid: false, digits: '', error: 'Enter a valid phone number.' };
    }
    const allowedLengths = NATIONAL_LENGTHS_BY_COUNTRY[cleanCountry];
    digits =
      allowedLengths && allowedLengths.includes(localDigits.length)
        ? `${cleanCountry}${localDigits}`
        : localDigits;
  }

  if (!digits) {
    return { valid: false, digits: '', error: 'Enter a valid phone number.' };
  }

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

export { applyTemplateVars, type TemplateVars } from '../../shared/templateVars';

export interface VcardInput {
  name: string;
  org?: string;
  title?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  note?: string;
}

export interface VcardValidationErrors {
  name?: string;
  phone?: string;
  email?: string;
  website?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Escapes vCard 3.0 value fields: backslash first, then newlines, comma, semicolon.
 */
export function escapeVcardValue(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replaceAll(',', '\\,')
    .replaceAll(';', '\\;');
}

/**
 * Trims and collapses internal spaces, placing the last word in family name
 * and preceding words in given name. Single-word names map to given name only.
 */
export function splitName(fullName: string): { first: string; last: string } {
  const cleaned = fullName.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    throw new Error('Full name is required.');
  }
  const parts = cleaned.split(' ');
  if (parts.length === 1) {
    return { first: parts[0], last: '' };
  }
  return {
    first: parts.slice(0, -1).join(' '),
    last: parts[parts.length - 1],
  };
}

/**
 * Strips all non-digits (no default country code). Valid range: 3–15 digits.
 */
export function normalizeTel(raw: string): string | null {
  if (!raw.trim()) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 3 || digits.length > 15) return null;
  return digits;
}

/**
 * Prepends https:// when scheme is absent, then validates via new URL().
 */
export function normalizeWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname) return null;
    return candidate;
  } catch {
    return null;
  }
}

/**
 * Produces a lowercase, filesystem-safe filename base (without .vcf extension).
 */
export function sanitizeFilename(raw: string): string {
  const slug = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'contact';
}

export function validateVcardInput(input: VcardInput): VcardValidationErrors {
  const errors: VcardValidationErrors = {};
  if (!input.name.trim()) {
    errors.name = 'Full name is required.';
  }
  if (input.phone && input.phone.trim() && !normalizeTel(input.phone)) {
    errors.phone = 'Enter 3 to 15 digits.';
  }
  if (input.email && input.email.trim() && !EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (input.website && input.website.trim() && !normalizeWebsite(input.website)) {
    errors.website = 'Enter a valid website URL (e.g. example.com).';
  }
  return errors;
}

/**
 * Builds an RFC 2426 vCard 3.0 string using CRLF (\r\n) line endings,
 * including a trailing CRLF after END:VCARD. Empty optional fields are omitted.
 */
export function buildVCard(input: VcardInput): string {
  const errors = validateVcardInput(input);
  const firstError = errors.name ?? errors.phone ?? errors.email ?? errors.website;
  if (firstError) {
    throw new Error(firstError);
  }

  const trimmedName = input.name.trim();
  const { first, last } = splitName(trimmedName);

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVcardValue(trimmedName)}`,
    `N:${escapeVcardValue(last)};${escapeVcardValue(first)};;;`,
  ];

  const org = input.org?.trim() ?? '';
  if (org) lines.push(`ORG:${escapeVcardValue(org)}`);

  const title = input.title?.trim() ?? '';
  if (title) lines.push(`TITLE:${escapeVcardValue(title)}`);

  const phoneRaw = input.phone?.trim() ?? '';
  if (phoneRaw) {
    const digits = normalizeTel(phoneRaw);
    if (digits) lines.push(`TEL;TYPE=CELL:${digits}`);
  }

  const email = input.email?.trim() ?? '';
  if (email) lines.push(`EMAIL:${escapeVcardValue(email)}`);

  const websiteRaw = input.website?.trim() ?? '';
  if (websiteRaw) {
    const url = normalizeWebsite(websiteRaw);
    if (url) lines.push(`URL:${url}`);
  }

  const address = input.address?.trim() ?? '';
  if (address) lines.push(`ADR;TYPE=WORK:;;${escapeVcardValue(address)};;;;`);

  const note = input.note?.trim() ?? '';
  if (note) lines.push(`NOTE:${escapeVcardValue(note)}`);

  lines.push('END:VCARD');
  return `${lines.join('\r\n')}\r\n`;
}

export interface VcardRecentFields {
  name: string;
  company: string;
  title: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  note: string;
}

function unescapeVcardValue(value: string): string {
  return value.replace(/\\(\\|n|,|;)/g, (_match, ch: string) => {
    if (ch === 'n') return '\n';
    return ch;
  });
}

/**
 * Fallback parser for legacy prefs.vcardRecent entries that lack a `fields` object.
 * Extracts FN/ORG/TITLE/TEL/EMAIL/URL/ADR/NOTE lines; falls back to `fallbackLabel` for name.
 */
export function parseVcardFields(vcard: string, fallbackLabel = ''): VcardRecentFields {
  const fields: VcardRecentFields = {
    name: fallbackLabel,
    company: '',
    title: '',
    phone: '',
    email: '',
    website: '',
    address: '',
    note: '',
  };

  try {
    const lines = vcard.split(/\r\n|\r|\n/);
    let parsedFn = false;
    for (const line of lines) {
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) continue;
      const key = line.slice(0, colonIdx).toUpperCase();
      const rawVal = line.slice(colonIdx + 1);
      const baseKey = key.split(';')[0];

      if (baseKey === 'FN' && rawVal) {
        fields.name = unescapeVcardValue(rawVal);
        parsedFn = true;
      } else if (baseKey === 'ORG') {
        fields.company = unescapeVcardValue(rawVal);
      } else if (baseKey === 'TITLE') {
        fields.title = unescapeVcardValue(rawVal);
      } else if (baseKey === 'TEL') {
        fields.phone = rawVal.trim();
      } else if (baseKey === 'EMAIL') {
        fields.email = unescapeVcardValue(rawVal);
      } else if (baseKey === 'URL') {
        fields.website = rawVal.trim();
      } else if (baseKey === 'ADR') {
        const parts = rawVal.split(';');
        const street = parts.length >= 3 ? parts[2] : rawVal;
        fields.address = unescapeVcardValue(street);
      } else if (baseKey === 'NOTE') {
        fields.note = unescapeVcardValue(rawVal);
      }
    }
    if (!parsedFn) {
      fields.name = fallbackLabel;
    }
  } catch {
    fields.name = fallbackLabel;
  }

  return fields;
}

/**
 * Normalizes current vCard form values into the 8-field prefill payload
 * passed via router state to /tool/business-card (all fields trimmed strings).
 */
export function toVcardPrefillFields(input: VcardInput): VcardRecentFields {
  return {
    name: input.name.trim(),
    company: input.org?.trim() ?? '',
    title: input.title?.trim() ?? '',
    phone: input.phone?.trim() ?? '',
    email: input.email?.trim() ?? '',
    website: input.website?.trim() ?? '',
    address: input.address?.trim() ?? '',
    note: input.note?.trim() ?? '',
  };
}

/**
 * Extracts all 8 form fields from router prefill state, returning null if
 * absent or invalid. Missing/non-string fields map to '' so stale values clear.
 */
export function fromVcardPrefillFields(raw: unknown): VcardInput | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const pick = (key: keyof VcardRecentFields): string =>
    typeof obj[key] === 'string' ? obj[key] : '';
  return {
    name: pick('name'),
    org: pick('company'),
    title: pick('title'),
    phone: pick('phone'),
    email: pick('email'),
    website: pick('website'),
    address: pick('address'),
    note: pick('note'),
  };
}


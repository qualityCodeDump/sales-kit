export const VPA_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
const AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;

export interface UpiLinkInput {
  vpa: string;
  name: string;
  amount?: string | number;
  note?: string;
}

export interface UpiFormErrors {
  name?: string;
  vpa?: string;
  amount?: string;
}

export function isValidPayeeName(name: string): boolean {
  return name.trim().length > 0;
}

export function isValidVpa(vpa: string): boolean {
  return VPA_REGEX.test(vpa.trim());
}

export function isValidAmount(amount: string | number): boolean {
  const raw = typeof amount === 'number' ? String(amount) : amount.trim();
  if (!raw || !AMOUNT_REGEX.test(raw)) {
    return false;
  }
  const value = Number(raw);
  return Number.isFinite(value) && value > 0;
}

export function formatUpiAmount(amount?: string | number): string {
  if (amount === undefined || amount === null) return '';
  const raw = typeof amount === 'number' ? String(amount) : amount.trim();
  if (!raw) return '';
  const value = Number(raw);
  return Number.isFinite(value) ? value.toFixed(2) : '';
}

export function validateUpiForm(fields: {
  name: string;
  vpa: string;
  amount: string;
}): UpiFormErrors {
  const errors: UpiFormErrors = {};
  if (!isValidPayeeName(fields.name)) {
    errors.name = 'Enter a payee name.';
  }
  if (!fields.vpa.trim()) {
    errors.vpa = 'Enter a UPI ID like name@bank.';
  } else if (!isValidVpa(fields.vpa)) {
    errors.vpa = 'Use a valid UPI ID format (e.g. name@okaxis).';
  }
  const rawAmount = fields.amount.trim();
  if (rawAmount) {
    if (!AMOUNT_REGEX.test(rawAmount)) {
      errors.amount = 'Enter a positive number with up to 2 decimal places.';
    } else if (Number(rawAmount) <= 0) {
      errors.amount = 'Amount must be greater than ₹0.';
    }
  }
  return errors;
}

/**
 * Builds an NPCI-compatible UPI intent link with exact param order:
 *   pa, pn, [am], cu=INR, [tn]
 * Blank amount omits &am= (open amount); blank note omits &tn=.
 */
export function buildUpiLink({ vpa, name, amount, note }: UpiLinkInput): string {
  const cleanVpa = vpa.trim();
  const cleanName = name.trim();
  const cleanAmount = formatUpiAmount(amount);
  const cleanNote = (note ?? '').trim();

  const amountPart = cleanAmount.length > 0 ? `&am=${cleanAmount}` : '';
  const base =
    `upi://pay?pa=${cleanVpa}` +
    `&pn=${encodeURIComponent(cleanName)}` +
    amountPart +
    `&cu=INR`;

  if (cleanNote.length > 0) {
    return `${base}&tn=${encodeURIComponent(cleanNote)}`;
  }

  return base;
}

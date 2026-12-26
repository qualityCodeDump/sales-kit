export interface CardContactLine {
  text: string;
  x: number;
  y: number;
}

export interface CardContactBlock {
  lines: CardContactLine[];
  fontSize: number;
  lineHeight: number;
  x: number;
  maxWidth: number;
  color: string;
  overflows: boolean;
  rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export const CONTACT_MIN_FONT = 14;
const CONTACT_MAX_FONT = 38;
const CONTACT_MAX_WIDTH = 520;
const CONTACT_RIGHT_X = 1500;
const CONTACT_BOTTOM_Y = 910;

function estimateWidth(text: string, fontSize: number): number {
  return text.length * fontSize * 0.56;
}

function wrapNaturally(text: string, maxChars: number): string[] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return [];
  const words = clean.split(' ');
  const out: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else if (!current) {
      out.push(word);
    } else {
      out.push(current);
      current = word;
    }
  }
  if (current) out.push(current);
  return out;
}

/**
 * Computes the bottom-right contact block by wrapping naturally and shrinking font size
 * (38px down to 14px) until the entire block fits within maxWidth=520px and below
 * minContactTopY (qr.bracketY + qr.bracketSize + 40). No line cap and no ellipsis.
 * Sets `overflows: true` if even at 14px it cannot fit inside the available rect.
 */
export function computeContactBlock(
  input: { phone?: string; email?: string; address?: string },
  minContactTopY: number,
  sx: number,
  sy: number
): CardContactBlock {
  const phoneText = input.phone?.trim() ? `P. ${input.phone.trim()}` : '';
  const emailText = input.email?.trim() ? `M. ${input.email.trim()}` : '';
  const addressLinesRaw = (input.address?.trim() ?? '')
    .split(/\r\n|\r|\n/)
    .map((part) => part.trim())
    .filter(Boolean);

  let chosenFont = CONTACT_MIN_FONT;
  let chosenLineHeight = Math.round(CONTACT_MIN_FONT * 1.28);
  let chosenLines: string[] = [];
  let fits = true;

  for (let fontSize = CONTACT_MAX_FONT; fontSize >= CONTACT_MIN_FONT; fontSize -= 2) {
    const maxChars = Math.max(12, Math.floor(CONTACT_MAX_WIDTH / (fontSize * 0.56)));
    const lines: string[] = [];
    if (phoneText) lines.push(...wrapNaturally(phoneText, maxChars));
    if (emailText) lines.push(...wrapNaturally(emailText, maxChars));
    for (const part of addressLinesRaw) {
      lines.push(...wrapNaturally(part, maxChars));
    }

    const lineHeight = Math.round(fontSize * 1.28);
    const blockHeight = lines.length > 0 ? (lines.length - 1) * lineHeight + fontSize : 0;
    const blockTop = lines.length > 0 ? CONTACT_BOTTOM_Y - blockHeight : CONTACT_BOTTOM_Y;
    const fitsWidth = lines.every((line) => estimateWidth(line, fontSize) <= CONTACT_MAX_WIDTH + 2);
    const fitsHeight = blockTop >= minContactTopY;

    chosenFont = fontSize;
    chosenLineHeight = lineHeight;
    chosenLines = lines;
    fits = fitsWidth && fitsHeight;
    if (fits) break;
  }

  const lines: CardContactLine[] = chosenLines.map((text, idx) => ({
    text,
    x: CONTACT_RIGHT_X * sx,
    y: (CONTACT_BOTTOM_Y - (chosenLines.length - 1 - idx) * chosenLineHeight) * sy,
  }));

  const blockHeight =
    chosenLines.length > 0 ? (chosenLines.length - 1) * chosenLineHeight + chosenFont : 0;
  const blockTop = chosenLines.length > 0 ? CONTACT_BOTTOM_Y - blockHeight : CONTACT_BOTTOM_Y;
  const maxLineWidth = chosenLines.reduce(
    (max, line) => Math.max(max, estimateWidth(line, chosenFont)),
    0
  );
  const blockWidth = Math.min(CONTACT_MAX_WIDTH, maxLineWidth);

  return {
    lines,
    fontSize: chosenFont * sy,
    lineHeight: chosenLineHeight * sy,
    x: CONTACT_RIGHT_X * sx,
    maxWidth: CONTACT_MAX_WIDTH * sx,
    color: '#111111',
    overflows: chosenLines.length > 0 && !fits,
    rect: {
      x: (CONTACT_RIGHT_X - blockWidth) * sx,
      y: blockTop * sy,
      width: blockWidth * sx,
      height: blockHeight * sy,
    },
  };
}

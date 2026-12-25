import type { VcardInput } from '../vcard/vcard';

export const CARD_WIDTH = 1600;
export const CARD_HEIGHT = 1000;

export interface CardNameLine {
  text: string;
  x: number;
  y: number;
}

export interface CardContactLine {
  text: string;
  x: number;
  y: number;
}

export interface CardLayout {
  width: number;
  height: number;
  contours: string[];
  name: {
    lines: CardNameLine[];
    fontSize: number;
    lineHeight: number;
    color: string;
    maxWidth: number;
  };
  title: {
    text: string;
    x: number;
    y: number;
    arrowStartX: number;
    arrowEndX: number;
    arrowY: number;
    arrowStrokeWidth: number;
    textX: number;
    fontSize: number;
    color: string;
  } | null;
  qr: {
    x: number;
    y: number;
    size: number;
    bracketPad: number;
    bracketArm: number;
    bracketStrokeWidth: number;
    bracketX: number;
    bracketY: number;
    bracketSize: number;
  };
  contact: {
    lines: CardContactLine[];
    fontSize: number;
    lineHeight: number;
    x: number;
    maxWidth: number;
    color: string;
  };
}

/**
 * Shared topographic contour curves in 1600x1000 space (subtle low-contrast background).
 * Used identically by SVG CardPreview and Canvas PNG export.
 */
export const CARD_CONTOUR_PATHS: string[] = [
  // Top-right sweeping family
  'M 980 -40 C 900 180, 1180 340, 1660 280',
  'M 910 -40 C 820 220, 1120 420, 1660 360',
  'M 840 -40 C 740 260, 1060 500, 1660 440',
  'M 770 -40 C 660 300, 1000 580, 1660 520',
  'M 700 -40 C 580 340, 940 660, 1660 600',
  'M 630 -40 C 500 380, 880 740, 1660 680',
  'M 1060 -40 C 990 140, 1240 270, 1660 200',
  'M 1140 -40 C 1080 100, 1300 200, 1660 120',
  // Bottom-left sweeping family
  'M -40 720 C 200 680, 380 820, 480 1060',
  'M -40 630 C 250 580, 470 760, 580 1060',
  'M -40 540 C 300 480, 560 700, 690 1060',
  'M -40 450 C 360 390, 650 640, 800 1060',
  'M -40 360 C 420 300, 740 580, 910 1060',
  'M -40 810 C 150 780, 290 890, 370 1060',
];

/**
 * Splits a full name into max 2 uppercase lines without truncation/ellipsis.
 * Example: 'Ram Kapoor' -> ['RAM', 'KAPOOR'], 'Ram Mohan Kumar' -> ['RAM MOHAN', 'KUMAR'].
 */
export function splitCardNameLines(fullName: string): string[] {
  const cleaned = fullName.trim().replace(/\s+/g, ' ').toUpperCase();
  if (!cleaned) return [];
  const words = cleaned.split(' ');
  if (words.length === 1) return [words[0]];
  return [words.slice(0, -1).join(' '), words[words.length - 1]];
}

/**
 * Formats bottom-right contact lines (P. / M. / address) omitting blank values.
 * Company is intentionally excluded from the printed card.
 */
export function formatCardContactLines(input: {
  phone?: string;
  email?: string;
  address?: string;
}): string[] {
  const lines: string[] = [];
  const phone = input.phone?.trim() ?? '';
  if (phone) lines.push(`P. ${phone}`);

  const email = input.email?.trim() ?? '';
  if (email) lines.push(`M. ${email}`);

  const address = input.address?.trim() ?? '';
  if (address) {
    for (const part of address.split(/\r\n|\r|\n/)) {
      const clean = part.trim();
      if (clean) lines.push(clean);
    }
  }
  return lines;
}

function estimateTextWidth(text: string, fontSize: number, bold: boolean): number {
  const factor = bold ? 0.68 : 0.56;
  return text.length * fontSize * factor;
}

function wrapLineByChars(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(' ');
  const out: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars || !current) {
      current = candidate;
    } else {
      out.push(current);
      current = word;
    }
  }
  if (current) out.push(current);
  return out;
}

/**
 * Single source of truth for Business Card geometry (default 1600x1000).
 * Both the live SVG preview and the PNG canvas export render directly from this object.
 */
export function computeCardLayout(
  input: VcardInput,
  width: number = CARD_WIDTH,
  height: number = CARD_HEIGHT
): CardLayout {
  const sx = width / CARD_WIDTH;
  const sy = height / CARD_HEIGHT;

  // Name block (top-left, stacked max 2 uppercase lines, trailing period on last line)
  const rawNameLines = splitCardNameLines(input.name);
  const displayNameLines = rawNameLines.map((line, idx) =>
    idx === rawNameLines.length - 1 ? `${line}.` : line
  );
  const nameMaxWidth = 880;
  let nameFontSize = 152;
  while (nameFontSize > 76) {
    const widest = displayNameLines.reduce(
      (max, line) => Math.max(max, estimateTextWidth(line, nameFontSize, true)),
      0
    );
    if (widest <= nameMaxWidth) break;
    nameFontSize -= 6;
  }
  const nameLineHeight = Math.round(nameFontSize * 0.94);
  const nameStartX = 120;
  const nameStartY = 120;
  const nameLines: CardNameLine[] = displayNameLines.map((text, idx) => ({
    text,
    x: nameStartX * sx,
    y: (nameStartY + nameFontSize * 0.8 + idx * nameLineHeight) * sy,
  }));

  const nameBottomY =
    displayNameLines.length > 0
      ? nameStartY + nameFontSize * 0.8 + (displayNameLines.length - 1) * nameLineHeight + 24
      : nameStartY + 180;

  // Arrow + Job Title block (omitted when blank)
  const jobTitle = input.title?.trim() ?? '';
  let titleBlock: CardLayout['title'] = null;
  if (jobTitle) {
    const titleY = Math.max(460, Math.round(nameBottomY + 64));
    const titleMaxWidth = 760;
    let titleFontSize = 48;
    while (titleFontSize > 30) {
      if (estimateTextWidth(jobTitle, titleFontSize, false) <= titleMaxWidth) break;
      titleFontSize -= 2;
    }
    titleBlock = {
      text: jobTitle,
      x: 130 * sx,
      y: titleY * sy,
      arrowStartX: 130 * sx,
      arrowEndX: 238 * sx,
      arrowY: (titleY - titleFontSize * 0.32) * sy,
      arrowStrokeWidth: 4 * sy,
      textX: 264 * sx,
      fontSize: titleFontSize * sy,
      color: '#111111',
    };
  }

  // Mid-right QR code (260x260 with 24px rounded corner-bracket frame; right edge at x=1500)
  const qrSize = 260;
  const bracketPad = 24;
  const qrX = 1500 - bracketPad - qrSize; // 1216
  const qrY = 350;
  const bracketX = qrX - bracketPad; // 1192
  const bracketY = qrY - bracketPad; // 326
  const bracketSize = qrSize + bracketPad * 2; // 308

  // Bottom-right contact lines (P. / M. / address — right-aligned at x=1500, bottom margin 90)
  const rawContact = formatCardContactLines({
    phone: input.phone,
    email: input.email,
    address: input.address,
  });
  const contactMaxWidth = 760;
  const wrappedContact: string[] = [];
  for (const line of rawContact) {
    wrappedContact.push(...wrapLineByChars(line, 38));
  }
  const contactFontSize = wrappedContact.length > 4 ? 32 : 38;
  const contactLineHeight = Math.round(contactFontSize * 1.32);
  const contactRightX = 1500;
  const contactBottomY = 910;
  const contactLines: CardContactLine[] = wrappedContact.map((text, idx) => ({
    text,
    x: contactRightX * sx,
    y: (contactBottomY - (wrappedContact.length - 1 - idx) * contactLineHeight) * sy,
  }));

  return {
    width,
    height,
    contours: CARD_CONTOUR_PATHS,
    name: {
      lines: nameLines,
      fontSize: nameFontSize * sy,
      lineHeight: nameLineHeight * sy,
      color: '#111111',
      maxWidth: nameMaxWidth * sx,
    },
    title: titleBlock,
    qr: {
      x: qrX * sx,
      y: qrY * sy,
      size: qrSize * sx,
      bracketPad: bracketPad * sx,
      bracketArm: 40 * sx,
      bracketStrokeWidth: 8 * sx,
      bracketX: bracketX * sx,
      bracketY: bracketY * sy,
      bracketSize: bracketSize * sx,
    },
    contact: {
      lines: contactLines,
      fontSize: contactFontSize * sy,
      lineHeight: contactLineHeight * sy,
      x: contactRightX * sx,
      maxWidth: contactMaxWidth * sx,
      color: '#111111',
    },
  };
}

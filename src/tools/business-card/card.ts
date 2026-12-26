import { renderQrToCanvas } from '../../shared/qrHelpers';
import { buildVCard, sanitizeFilename, type VcardInput } from '../vcard/vcard';
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  computeCardLayout,
  formatCardContactLines,
  splitCardNameLines,
  type CardLayout,
} from './cardLayout';

export {
  CARD_HEIGHT,
  CARD_WIDTH,
  computeCardLayout,
  formatCardContactLines,
  splitCardNameLines,
  type CardLayout,
};

/**
 * Returns a lowercase, hyphenated PNG filename ending in `-card.png`.
 */
export function sanitizeCardFilename(fullName: string): string {
  return `${sanitizeFilename(fullName)}-card.png`;
}

/**
 * Reuses vCard 3.0 builder directly so QR payload is byte-identical to vCard tool output.
 */
export function buildCardVcard(input: VcardInput): string {
  return buildVCard(input);
}

function drawRoundedBracketCorner(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.arcTo(cx, cy, x2, y2, radius);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawQrBrackets(ctx: CanvasRenderingContext2D, qr: CardLayout['qr']): void {
  const left = qr.bracketX;
  const top = qr.bracketY;
  const right = qr.bracketX + qr.bracketSize;
  const bottom = qr.bracketY + qr.bracketSize;
  const arm = qr.bracketArm;
  const radius = 14;

  ctx.save();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = qr.bracketStrokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawRoundedBracketCorner(ctx, left, top + arm, left, top, left + arm, top, radius);
  drawRoundedBracketCorner(ctx, right - arm, top, right, top, right, top + arm, radius);
  drawRoundedBracketCorner(ctx, left, bottom - arm, left, bottom, left + arm, bottom, radius);
  drawRoundedBracketCorner(ctx, right - arm, bottom, right, bottom, right, bottom - arm, radius);
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  y: number,
  strokeWidth: number
): void {
  const head = 14;
  ctx.save();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(startX, y);
  ctx.lineTo(endX, y);
  ctx.moveTo(endX - head, y - head);
  ctx.lineTo(endX, y);
  ctx.lineTo(endX - head, y + head);
  ctx.stroke();
  ctx.restore();
}

export async function renderBusinessCardBlob(input: VcardInput): Promise<Blob> {
  const layout = computeCardLayout(input, CARD_WIDTH, CARD_HEIGHT);
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available.');
  }

  // White background + exact shared contour paths
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  ctx.save();
  ctx.strokeStyle = '#e5e5e5';
  ctx.lineWidth = 2;
  for (const d of layout.contours) {
    ctx.stroke(new Path2D(d));
  }
  ctx.restore();

  const fontStack = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

  // Top-left uppercase stacked name (exact layout coordinates, fit check via measureText)
  let nameFontSize = layout.name.fontSize;
  ctx.font = `800 ${nameFontSize}px ${fontStack}`;
  while (nameFontSize > 68) {
    const overflows = layout.name.lines.some(
      (line) => ctx.measureText(line.text).width > layout.name.maxWidth
    );
    if (!overflows) break;
    nameFontSize -= 4;
    ctx.font = `800 ${nameFontSize}px ${fontStack}`;
  }

  ctx.fillStyle = layout.name.color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const line of layout.name.lines) {
    ctx.fillText(line.text, line.x, line.y);
  }

  // Below name: long thin right arrow + job title
  if (layout.title) {
    drawArrow(
      ctx,
      layout.title.arrowStartX,
      layout.title.arrowEndX,
      layout.title.arrowY,
      layout.title.arrowStrokeWidth
    );
    ctx.font = `500 ${layout.title.fontSize}px ${fontStack}`;
    ctx.fillStyle = layout.title.color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(layout.title.text, layout.title.textX, layout.title.y);
  }

  // Mid-right vCard QR scaled strictly into the 260x260 box
  const vcard = buildCardVcard(input);
  const qrCanvas = document.createElement('canvas');
  qrCanvas.width = layout.qr.size;
  qrCanvas.height = layout.qr.size;
  await renderQrToCanvas(qrCanvas, vcard, {
    size: layout.qr.size,
    fg: '#111111',
    bg: '#ffffff',
    margin: 2,
  });

  // Pure white quiet-zone plate behind QR + rounded brackets
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(
    layout.qr.bracketX - 8,
    layout.qr.bracketY - 8,
    layout.qr.bracketSize + 16,
    layout.qr.bracketSize + 16
  );
  ctx.drawImage(qrCanvas, layout.qr.x, layout.qr.y, layout.qr.size, layout.qr.size);
  drawQrBrackets(ctx, layout.qr);

  // Bottom-right right-aligned contact lines (P. / M. / address — blanks omitted, no company)
  if (layout.contact.lines.length > 0) {
    let contactSize = layout.contact.fontSize;
    ctx.font = `500 ${contactSize}px ${fontStack}`;
    while (contactSize > 14) {
      const overflows = layout.contact.lines.some(
        (line) => ctx.measureText(line.text).width > layout.contact.maxWidth
      );
      if (!overflows) break;
      contactSize -= 2;
      ctx.font = `500 ${contactSize}px ${fontStack}`;
    }

    ctx.fillStyle = layout.contact.color;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    for (const line of layout.contact.lines) {
      ctx.fillText(line.text, line.x, line.y);
    }
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG image.'));
      },
      'image/png',
      1
    );
  });
}

export async function downloadBusinessCardPng(input: VcardInput): Promise<string> {
  const blob = await renderBusinessCardBlob(input);
  const filename = sanitizeCardFilename(input.name);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return filename;
}

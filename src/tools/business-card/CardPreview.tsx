import { useEffect, useMemo, useState } from 'react';
import { renderQrSvg } from '../../shared/qrHelpers';
import type { VcardInput } from '../vcard/vcard';
import { CARD_HEIGHT, CARD_WIDTH, computeCardLayout } from './cardLayout';

interface CardPreviewProps {
  values: VcardInput;
  vcardPayload: string | null;
  addressTooLong: boolean;
  busy: boolean;
  onDownloadPng: () => void;
  onCopyVcard: () => void;
  onShare: () => void;
}

const FONT_STACK = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export function CardPreview({
  values,
  vcardPayload,
  addressTooLong,
  busy,
  onDownloadPng,
  onCopyVcard,
  onShare,
}: CardPreviewProps) {
  const [qrSvgDataUrl, setQrSvgDataUrl] = useState('');
  const isPlaceholder = !values.name.trim();

  const layoutInput: VcardInput = useMemo(
    () =>
      isPlaceholder
        ? {
            name: 'Your Name',
            title: values.title?.trim() || 'Job Title',
            phone: values.phone,
            email: values.email,
            address: values.address,
          }
        : values,
    [isPlaceholder, values]
  );

  const layout = useMemo(
    () => computeCardLayout(layoutInput, CARD_WIDTH, CARD_HEIGHT),
    [layoutInput]
  );

  useEffect(() => {
    if (!vcardPayload) {
      setQrSvgDataUrl('');
      return;
    }
    let active = true;
    void renderQrSvg(vcardPayload, {
      size: layout.qr.size,
      fg: '#111111',
      bg: '#ffffff',
      margin: 2,
    })
      .then((svg) => {
        if (!active) return;
        setQrSvgDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      })
      .catch(() => {
        if (active) setQrSvgDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [vcardPayload, layout.qr.size]);

  const hasPayload = Boolean(vcardPayload);
  const { qr } = layout;
  const bLeft = qr.bracketX;
  const bTop = qr.bracketY;
  const bRight = qr.bracketX + qr.bracketSize;
  const bBottom = qr.bracketY + qr.bracketSize;
  const arm = qr.bracketArm;
  const rad = 14;

  const bracketPath = [
    `M ${bLeft} ${bTop + arm} L ${bLeft} ${bTop + rad} Q ${bLeft} ${bTop} ${bLeft + rad} ${bTop} L ${bLeft + arm} ${bTop}`,
    `M ${bRight - arm} ${bTop} L ${bRight - rad} ${bTop} Q ${bRight} ${bTop} ${bRight} ${bTop + rad} L ${bRight} ${bTop + arm}`,
    `M ${bLeft} ${bBottom - arm} L ${bLeft} ${bBottom - rad} Q ${bLeft} ${bBottom} ${bLeft + rad} ${bBottom} L ${bLeft + arm} ${bBottom}`,
    `M ${bRight - arm} ${bBottom} L ${bRight - rad} ${bBottom} Q ${bRight} ${bBottom} ${bRight} ${bBottom - rad} L ${bRight} ${bBottom - arm}`,
  ].join(' ');

  return (
    <section className="space-y-4 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Live preview · 1600×1000
        </p>
        {addressTooLong ? (
          <span role="alert" className="text-xs font-medium text-rose-600">
            Address too long
          </span>
        ) : (
          isPlaceholder && <span className="text-xs text-slate-500">Enter Full name to generate QR</span>
        )}
      </div>

      <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border-[1.5px] border-slate-900/85 bg-white">
        <svg
          viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}
          role="img"
          aria-label={isPlaceholder ? 'Sample business card preview' : `Business card for ${values.name.trim()}`}
          className="block h-full w-full select-none"
        >
          <rect x={0} y={0} width={CARD_WIDTH} height={CARD_HEIGHT} fill="#ffffff" />

          {/* Exact shared contour lines */}
          <g fill="none" stroke="#e5e5e5" strokeWidth={2}>
            {layout.contours.map((d, idx) => (
              <path key={idx} d={d} />
            ))}
          </g>

          {/* Top-left stacked uppercase name (never truncated with ellipsis) */}
          <g
            fill={isPlaceholder ? '#cbd5e1' : layout.name.color}
            fontFamily={FONT_STACK}
            fontSize={layout.name.fontSize}
            fontWeight={800}
          >
            {layout.name.lines.map((line, idx) => (
              <text key={idx} x={line.x} y={line.y}>
                {line.text}
              </text>
            ))}
          </g>

          {/* Arrow + Job title (omitted when blank) */}
          {layout.title && (
            <g>
              <g
                fill="none"
                stroke={isPlaceholder && !values.title?.trim() ? '#cbd5e1' : '#111111'}
                strokeWidth={layout.title.arrowStrokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line
                  x1={layout.title.arrowStartX}
                  y1={layout.title.arrowY}
                  x2={layout.title.arrowEndX}
                  y2={layout.title.arrowY}
                />
                <polyline
                  points={`${layout.title.arrowEndX - 14},${layout.title.arrowY - 14} ${layout.title.arrowEndX},${layout.title.arrowY} ${layout.title.arrowEndX - 14},${layout.title.arrowY + 14}`}
                />
              </g>
              <text
                x={layout.title.textX}
                y={layout.title.y}
                fill={isPlaceholder && !values.title?.trim() ? '#cbd5e1' : layout.title.color}
                fontFamily={FONT_STACK}
                fontSize={layout.title.fontSize}
                fontWeight={500}
              >
                {layout.title.text}
              </text>
            </g>
          )}

          {/* Quiet-zone white plate + QR + rounded corner brackets */}
          <rect
            x={qr.bracketX - 8}
            y={qr.bracketY - 8}
            width={qr.bracketSize + 16}
            height={qr.bracketSize + 16}
            fill="#ffffff"
          />
          {qrSvgDataUrl ? (
            <image
              href={qrSvgDataUrl}
              x={qr.x}
              y={qr.y}
              width={qr.size}
              height={qr.size}
              preserveAspectRatio="xMidYMid meet"
            />
          ) : (
            <g>
              <rect x={qr.x} y={qr.y} width={qr.size} height={qr.size} fill="#f1f5f9" />
              <text
                x={qr.x + qr.size / 2}
                y={qr.y + qr.size / 2 + 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontFamily={FONT_STACK}
                fontSize={28}
                fontWeight={700}
              >
                vCard QR
              </text>
            </g>
          )}
          <path
            d={bracketPath}
            fill="none"
            stroke="#111111"
            strokeWidth={qr.bracketStrokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Bottom-right right-aligned contact lines (P. / M. / address) */}
          <g
            fill={layout.contact.color}
            fontFamily={FONT_STACK}
            fontSize={layout.contact.fontSize}
            fontWeight={500}
            textAnchor="end"
          >
            {layout.contact.lines.map((line, idx) => (
              <text key={idx} x={line.x} y={line.y}>
                {line.text}
              </text>
            ))}
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          disabled={!hasPayload || busy}
          onClick={onDownloadPng}
          className="col-span-2 min-h-11 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-4 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
        >
          {busy ? 'Rendering PNG…' : 'Download PNG'}
        </button>
        <button
          type="button"
          disabled={!hasPayload}
          onClick={onCopyVcard}
          className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
        >
          Copy vCard
        </button>
        <button
          type="button"
          disabled={!hasPayload || busy}
          onClick={onShare}
          className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-[#BFE3FF]/50 px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
        >
          Share PNG
        </button>
      </div>

      <p className="text-center text-xs text-slate-500">
        Generated locally on your device. Company, website, and note are encoded in the QR only.
      </p>
    </section>
  );
}

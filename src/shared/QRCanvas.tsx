import { useEffect, useRef, useState } from 'react';
import {
  copyTextWithFallback,
  downloadQrPng,
  downloadQrSvg,
  renderQrSvg,
  renderQrToCanvas,
  shareTextLink,
  type ShareResult,
} from './qrHelpers';

export interface QRCanvasProps {
  text: string;
  size?: number;
  fg?: string;
  bg?: string;
  format?: 'png' | 'svg';
  ariaLabel?: string;
  className?: string;
}

export {
  copyTextWithFallback,
  downloadQrPng,
  downloadQrSvg,
  renderQrSvg,
  renderQrToCanvas,
  shareTextLink,
  type ShareResult,
};

export function QRCanvas({
  text,
  size = 240,
  fg = '#0f172a',
  bg = '#ffffff',
  format = 'png',
  ariaLabel = 'Generated QR code',
  className = '',
}: QRCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [svgDataUrl, setSvgDataUrl] = useState<string>('');
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setHasError(false);

    if (!text) {
      setSvgDataUrl('');
      return;
    }

    if (format === 'svg') {
      void renderQrSvg(text, { size, fg, bg })
        .then((svg) => {
          if (!active) return;
          setSvgDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
        })
        .catch(() => {
          if (active) setHasError(true);
        });
      return () => {
        active = false;
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    void renderQrToCanvas(canvas, text, { size, fg, bg }).catch(() => {
      if (active) setHasError(true);
    });

    return () => {
      active = false;
    };
  }, [text, size, fg, bg, format]);

  if (hasError) {
    return (
      <div
        role="alert"
        className={`flex items-center justify-center rounded-xl border-[1.5px] border-rose-600 bg-rose-50 p-4 text-center text-xs font-medium text-rose-700 ${className}`}
        style={{ width: size, height: size }}
      >
        Could not generate QR code. Check the entered text.
      </div>
    );
  }

  if (format === 'svg') {
    if (!svgDataUrl) {
      return (
        <div
          aria-hidden="true"
          className={`rounded-xl bg-slate-100 ${className}`}
          style={{ width: size, height: size }}
        />
      );
    }
    return (
      <img
        src={svgDataUrl}
        width={size}
        height={size}
        alt={ariaLabel}
        className={`block h-auto max-w-full rounded-xl bg-white ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
      className={`block h-auto max-w-full rounded-xl bg-white ${className}`}
    />
  );
}

import QRCode from 'qrcode';

export interface QrRenderOptions {
  size?: number;
  fg?: string;
  bg?: string;
  margin?: number;
}

const DEFAULT_FG = '#0f172a';
const DEFAULT_BG = '#ffffff';
const DEFAULT_MARGIN = 2;

export async function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  options: QrRenderOptions = {}
): Promise<void> {
  await QRCode.toCanvas(canvas, text, {
    width: options.size ?? 240,
    margin: options.margin ?? DEFAULT_MARGIN,
    errorCorrectionLevel: 'M',
    color: {
      dark: options.fg ?? DEFAULT_FG,
      light: options.bg ?? DEFAULT_BG,
    },
  });
}

export async function renderQrSvg(text: string, options: QrRenderOptions = {}): Promise<string> {
  return QRCode.toString(text, {
    type: 'svg',
    width: options.size ?? 240,
    margin: options.margin ?? DEFAULT_MARGIN,
    errorCorrectionLevel: 'M',
    color: {
      dark: options.fg ?? DEFAULT_FG,
      light: options.bg ?? DEFAULT_BG,
    },
  });
}

export async function downloadQrPng(
  text: string,
  filename: string,
  options: QrRenderOptions = {}
): Promise<void> {
  const size = options.size ?? 1024;
  const dataUrl = await QRCode.toDataURL(text, {
    width: size,
    margin: options.margin ?? DEFAULT_MARGIN,
    errorCorrectionLevel: 'M',
    color: {
      dark: options.fg ?? DEFAULT_FG,
      light: options.bg ?? DEFAULT_BG,
    },
  });
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function downloadQrSvg(
  text: string,
  filename: string,
  options: QrRenderOptions = {}
): Promise<void> {
  const svg = await renderQrSvg(text, { ...options, size: options.size ?? 512 });
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy.
    }
  }

  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    textarea.remove();
  }
  return copied;
}

export type ShareResult = 'shared' | 'cancelled' | 'unsupported';

export async function shareTextLink(payload: {
  title?: string;
  text?: string;
  url?: string;
}): Promise<ShareResult> {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
    return 'unsupported';
  }
  try {
    await navigator.share(payload);
    return 'shared';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return 'cancelled';
    }
    return 'unsupported';
  }
}

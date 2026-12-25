import { useToast } from '../../components/Toast';
import {
  QRCanvas,
  copyTextWithFallback,
  downloadQrPng,
  downloadQrSvg,
  shareTextLink,
} from '../../shared/QRCanvas';
import type { QrExportSize, QrMode } from './qr';

export interface GeneratedQr {
  mode: QrMode;
  payload: string;
  label: string;
}

interface QrOutputCardProps {
  generated: GeneratedQr | null;
  exportSize: QrExportSize;
}

export function QrOutputCard({ generated, exportSize }: QrOutputCardProps) {
  const { showToast } = useToast();

  const filenameBase = generated ? `saleskit-qr-${generated.mode}` : 'saleskit-qr';

  const handleDownloadPng = async () => {
    if (!generated) return;
    try {
      await downloadQrPng(generated.payload, filenameBase, { size: exportSize });
      showToast(`Downloaded PNG (${exportSize}×${exportSize})`, { tone: 'success' });
    } catch {
      showToast('Could not download PNG', { tone: 'error' });
    }
  };

  const handleDownloadSvg = async () => {
    if (!generated) return;
    try {
      await downloadQrSvg(generated.payload, filenameBase, { size: exportSize });
      showToast(`Downloaded SVG (${exportSize}×${exportSize})`, { tone: 'success' });
    } catch {
      showToast('Could not download SVG', { tone: 'error' });
    }
  };

  const handleCopy = async () => {
    if (!generated) return;
    const copied = await copyTextWithFallback(generated.payload);
    if (copied) {
      showToast('Payload copied', { tone: 'success' });
    } else {
      showToast('Copy failed — select text manually', { tone: 'error' });
    }
  };

  const handleShare = async () => {
    if (!generated) return;
    const result = await shareTextLink({
      title: 'QR Code Payload',
      text: generated.payload,
    });
    if (result === 'shared') return;
    if (result === 'unsupported') {
      const copied = await copyTextWithFallback(generated.payload);
      showToast(copied ? 'Share unavailable — payload copied' : 'Share not supported here', {
        tone: copied ? 'success' : 'error',
      });
    }
  };

  return (
    <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start">
      {!generated ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-slate-900/30 bg-slate-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-slate-900">Your QR code will appear here</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Choose Text, URL, Wi-Fi, Phone, or Email and tap Generate QR Code.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="w-full max-w-[240px] rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-3 lg:max-w-[300px]">
              <QRCanvas
                text={generated.payload}
                size={240}
                ariaLabel={`QR code for ${generated.label}`}
                className="mx-auto w-full"
              />
            </div>
            <p className="mt-2 text-xs font-medium text-slate-500">
              Export: {exportSize}×{exportSize}
            </p>
          </div>

          <div className="rounded-xl border border-slate-900/15 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Encoded payload
            </p>
            <p className="mt-1 break-all text-xs font-medium text-slate-800">
              {generated.mode === 'wifi' ? generated.label : generated.payload}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              className="min-h-11 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-3 text-xs font-semibold text-white transition-transform duration-150 active:scale-[0.99]"
            >
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadSvg()}
              className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
            >
              Download SVG
            </button>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
            >
              Copy payload
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-[#BFE3FF]/50 px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
            >
              Share
            </button>
          </div>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-slate-500">
        Generated locally on your device. No data is uploaded.
      </p>
    </section>
  );
}

import { useToast } from '../../components/Toast';
import {
  QRCanvas,
  copyTextWithFallback,
  downloadQrPng,
  downloadQrSvg,
  shareTextLink,
} from '../../shared/QRCanvas';

export interface GeneratedVcard {
  label: string;
  vcard: string;
  filename: string;
}

interface VcardOutputCardProps {
  generated: GeneratedVcard | null;
}

function downloadVcfFile(vcard: string, filename: string): void {
  const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.vcf') ? filename : `${filename}.vcf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function VcardOutputCard({ generated }: VcardOutputCardProps) {
  const { showToast } = useToast();

  const handleDownloadVcf = () => {
    if (!generated) return;
    try {
      downloadVcfFile(generated.vcard, generated.filename);
      showToast(`Downloaded ${generated.filename}.vcf`, { tone: 'success' });
    } catch {
      showToast('Could not download .vcf file', { tone: 'error' });
    }
  };

  const handleDownloadPng = async () => {
    if (!generated) return;
    try {
      await downloadQrPng(generated.vcard, `${generated.filename}-qr`, { size: 1024 });
      showToast('Downloaded PNG (1024×1024)', { tone: 'success' });
    } catch {
      showToast('Could not download PNG', { tone: 'error' });
    }
  };

  const handleDownloadSvg = async () => {
    if (!generated) return;
    try {
      await downloadQrSvg(generated.vcard, `${generated.filename}-qr`, { size: 1024 });
      showToast('Downloaded SVG', { tone: 'success' });
    } catch {
      showToast('Could not download SVG', { tone: 'error' });
    }
  };

  const handleCopy = async () => {
    if (!generated) return;
    const copied = await copyTextWithFallback(generated.vcard);
    showToast(copied ? 'vCard text copied' : 'Copy failed — select text manually', {
      tone: copied ? 'success' : 'error',
    });
  };

  const handleShare = async () => {
    if (!generated) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const file = new File([generated.vcard], `${generated.filename}.vcf`, {
          type: 'text/vcard;charset=utf-8',
        });
        if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: generated.label, files: [file] });
          return;
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        // Fall back to text share below.
      }
    }

    const result = await shareTextLink({
      title: generated.label,
      text: generated.vcard,
    });
    if (result === 'shared' || result === 'cancelled') return;
    const copied = await copyTextWithFallback(generated.vcard);
    showToast(copied ? 'Share unavailable — vCard copied' : 'Share not supported here', {
      tone: copied ? 'success' : 'error',
    });
  };

  return (
    <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start">
      {!generated ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-slate-900/30 bg-slate-50/70 p-6 text-center">
          <p className="text-sm font-semibold text-slate-900">Your digital card will appear here</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Enter a full name and tap Generate vCard &amp; QR to export a .vcf file or scannable QR.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col items-center">
            <div className="w-full max-w-[240px] rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-3 lg:max-w-[280px]">
              <QRCanvas
                text={generated.vcard}
                size={240}
                ariaLabel={`vCard QR code for ${generated.label}`}
                className="mx-auto w-full"
              />
            </div>
            <p className="mt-2 text-xs font-medium text-slate-500">
              {generated.filename}.vcf · PNG 1024×1024
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadVcf}
              className="col-span-2 min-h-11 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-4 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99]"
            >
              Download .vcf
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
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
              Copy vCard
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-[#BFE3FF]/50 px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
            >
              Share
            </button>
          </div>

          <pre className="max-h-44 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-slate-900/15 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800">
            {generated.vcard}
          </pre>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-slate-500">
        Created locally on your device. Contact details never leave this browser.
      </p>
    </section>
  );
}

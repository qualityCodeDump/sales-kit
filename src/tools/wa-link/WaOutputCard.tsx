import { useEffect, useState } from 'react';
import { useToast } from '../../components/Toast';
import { UiIcon } from '../../icons';
import {
  QRCanvas,
  copyTextWithFallback,
  downloadQrPng,
  shareTextLink,
} from '../../shared/QRCanvas';

export interface GeneratedWaLink {
  url: string;
  digits: string;
  message: string;
}

interface WaOutputCardProps {
  generated: GeneratedWaLink | null;
}

export function WaOutputCard({ generated }: WaOutputCardProps) {
  const { showToast } = useToast();
  const [showQr, setShowQr] = useState(false);

  useEffect(() => {
    if (!generated) setShowQr(false);
  }, [generated]);

  const handleCopy = async () => {
    if (!generated) return;
    const copied = await copyTextWithFallback(generated.url);
    showToast(copied ? 'WhatsApp link copied.' : 'Could not copy link.', {
      tone: copied ? 'success' : 'error',
    });
  };

  const handleShare = async () => {
    if (!generated) return;
    const result = await shareTextLink({
      title: `WhatsApp chat (+${generated.digits})`,
      text: generated.message || `Chat on WhatsApp: +${generated.digits}`,
      url: generated.url,
    });
    if (result === 'unsupported') {
      const copied = await copyTextWithFallback(generated.url);
      showToast(copied ? 'Share not available — link copied.' : 'Sharing is not supported here.', {
        tone: copied ? 'default' : 'error',
      });
    }
  };

  const handleDownloadQr = async () => {
    if (!generated) return;
    try {
      await downloadQrPng(generated.url, `wa-link-${generated.digits}.png`, { size: 1024 });
      showToast('QR PNG downloaded (1024px).', { tone: 'success' });
    } catch {
      showToast('Could not download QR PNG.', { tone: 'error' });
    }
  };

  return (
    <aside className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start">
      {!generated ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-slate-900/30 bg-[#BFE3FF]/25 p-6 text-center">
          <p className="text-sm font-semibold text-slate-900">Your link will appear here</p>
          <p className="mt-1 text-xs text-slate-600">
            Enter a phone number and optional message to generate a wa.me click-to-chat link.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border-[1.5px] border-slate-900/15 bg-[#BFE3FF]/25 p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Generated link
            </p>
            <p className="mt-1 break-all font-mono text-xs leading-relaxed text-slate-900">
              {generated.url}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <a
              href={generated.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.98]"
            >
              Open WhatsApp
            </a>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-slate-900 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              Copy link
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              Share
            </button>
            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              aria-expanded={showQr}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              {showQr ? 'Hide QR' : 'Show QR'}
            </button>
          </div>

          {showQr && (
            <div className="flex flex-col items-center gap-3 rounded-xl border-[1.5px] border-slate-900/15 bg-white p-4">
              <QRCanvas
                text={generated.url}
                size={220}
                format="png"
                ariaLabel={`QR code for WhatsApp chat with +${generated.digits}`}
              />
              <button
                type="button"
                onClick={() => void handleDownloadQr()}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-slate-900 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
              >
                <UiIcon name="download" className="h-4 w-4" />
                <span>Download QR PNG</span>
              </button>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 rounded-xl border border-slate-900/15 bg-[#FFF0B3]/60 px-3 py-2 text-xs text-slate-800">
        Runs 100% locally. No messages are sent or stored on any server.
      </p>
    </aside>
  );
}

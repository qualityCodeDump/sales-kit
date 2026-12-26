import { useToast } from '../../components/Toast';
import { UiIcon } from '../../icons';
import {
  QRCanvas,
  copyTextWithFallback,
  downloadQrPng,
  downloadQrSvg,
  shareTextLink,
} from '../../shared/QRCanvas';

export interface GeneratedQr {
  link: string;
  name: string;
  vpa: string;
  amount: string;
  note: string;
}

interface UpiOutputCardProps {
  generated: GeneratedQr | null;
}

export function UpiOutputCard({ generated }: UpiOutputCardProps) {
  const { showToast } = useToast();

  const fileSlug = generated ? generated.vpa.replace(/[^a-zA-Z0-9._-]/g, '_') : 'upi';
  const amountSuffix = generated?.amount ? `-${generated.amount}` : '';
  const amountLabel = generated?.amount ? `₹${generated.amount}` : 'Open amount';

  const handleDownloadPng = async () => {
    if (!generated) return;
    try {
      await downloadQrPng(generated.link, `upi-qr-${fileSlug}${amountSuffix}.png`, {
        size: 1024,
      });
      showToast('PNG downloaded (1024px).', { tone: 'success' });
    } catch {
      showToast('Could not download PNG.', { tone: 'error' });
    }
  };

  const handleDownloadSvg = async () => {
    if (!generated) return;
    try {
      await downloadQrSvg(generated.link, `upi-qr-${fileSlug}${amountSuffix}.svg`);
      showToast('SVG downloaded.', { tone: 'success' });
    } catch {
      showToast('Could not download SVG.', { tone: 'error' });
    }
  };

  const handleCopy = async () => {
    if (!generated) return;
    const copied = await copyTextWithFallback(generated.link);
    showToast(copied ? 'UPI link copied.' : 'Could not copy link.', {
      tone: copied ? 'success' : 'error',
    });
  };

  const handleShare = async () => {
    if (!generated) return;
    const title = generated.amount
      ? `Pay ₹${generated.amount} to ${generated.name}`
      : `Pay ${generated.name}`;
    const text = generated.amount
      ? `UPI payment link for ₹${generated.amount} to ${generated.name} (${generated.vpa})`
      : `UPI payment link for ${generated.name} (${generated.vpa})`;
    const result = await shareTextLink({
      title,
      text,
      url: generated.link,
    });
    if (result === 'unsupported') {
      const copied = await copyTextWithFallback(generated.link);
      showToast(copied ? 'Share not available — link copied.' : 'Sharing is not supported here.', {
        tone: copied ? 'default' : 'error',
      });
    }
  };

  return (
    <aside className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start">
      {!generated ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border-[1.5px] border-dashed border-slate-900/30 bg-[#CDEFD8]/25 p-6 text-center">
          <p className="text-sm font-semibold text-slate-900">Your QR will appear here</p>
          <p className="mt-1 text-xs text-slate-600">
            Enter payee name, UPI ID, and an optional amount to create a scannable offline QR code.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col items-center rounded-xl border-[1.5px] border-slate-900/15 bg-white p-4">
            <QRCanvas
              text={generated.link}
              size={240}
              format="png"
              ariaLabel={
                generated.amount
                  ? `UPI QR code to pay ₹${generated.amount} to ${generated.name}`
                  : `UPI QR code to pay ${generated.name}`
              }
            />
            <p className="mt-3 text-base font-bold text-slate-900">
              {generated.amount ? amountLabel : 'Open amount (payer enters)'}
            </p>
            <p className="text-sm font-semibold text-slate-800">{generated.name}</p>
            <p className="text-xs text-slate-500">{generated.vpa}</p>
            {generated.note && (
              <p className="mt-1 text-xs text-slate-600">Note: {generated.note}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <a
              href={generated.link}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.98]"
            >
              Open in UPI app
            </a>
            <button
              type="button"
              onClick={() => void handleDownloadPng()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-slate-900 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              <UiIcon name="download" className="h-4 w-4" />
              <span>Download PNG</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-slate-900/80 bg-white px-2 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              Copy link
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadSvg()}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-slate-900/80 bg-white px-2 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              SVG
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border-[1.5px] border-slate-900/80 bg-white px-2 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.98]"
            >
              Share
            </button>
          </div>
        </div>
      )}

      <p className="mt-4 rounded-xl border border-slate-900/15 bg-[#FFF0B3]/70 px-3 py-2 text-xs text-slate-800">
        This app only builds a payment link; it does not process money.
      </p>
    </aside>
  );
}

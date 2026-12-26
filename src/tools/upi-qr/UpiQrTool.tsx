import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useToast } from '../../components/Toast';
import {
  captureDefaults,
  getBusinessDefaults,
  type RecentPayeeRecord,
} from '../../storage/schema';
import { UpiOutputCard, type GeneratedQr } from './UpiOutputCard';
import {
  getLastUpiNote,
  getRecentPayees,
  saveLastUpiNote,
  saveRecentPayee,
} from './storage';
import { buildUpiLink, formatUpiAmount, validateUpiForm } from './upi';

interface TouchedState {
  name: boolean;
  vpa: boolean;
  amount: boolean;
}

interface PrefillHintState {
  name: boolean;
  vpa: boolean;
  note: boolean;
}

export function UpiQrTool() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [vpa, setVpa] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [touched, setTouched] = useState<TouchedState>({ name: false, vpa: false, amount: false });
  const [prefilled, setPrefilled] = useState<PrefillHintState>({
    name: false,
    vpa: false,
    note: false,
  });
  const [recentPayees, setRecentPayees] = useState<RecentPayeeRecord[]>([]);
  const [generated, setGenerated] = useState<GeneratedQr | null>(null);
  const [savedChip, setSavedChip] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const [defaults, recents] = await Promise.all([getBusinessDefaults(), getRecentPayees()]);
      if (!active) return;
      const savedName = defaults.businessName?.trim() ?? '';
      const savedVpa = defaults.vpa?.trim() ?? '';
      const savedNote = getLastUpiNote().trim();

      if (savedName) setName(savedName);
      if (savedVpa) setVpa(savedVpa);
      if (savedNote) setNote(savedNote);
      setPrefilled({
        name: savedName.length > 0,
        vpa: savedVpa.length > 0,
        note: savedNote.length > 0,
      });
      setRecentPayees(recents);
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const errors = useMemo(() => validateUpiForm({ name, vpa, amount }), [name, vpa, amount]);
  const isFormValid = !errors.name && !errors.vpa && !errors.amount;

  const handleSelectRecent = (payee: RecentPayeeRecord) => {
    setName(payee.name ?? '');
    setVpa(payee.vpa);
    setPrefilled((prev) => ({ ...prev, name: false, vpa: false }));
    setTouched((prev) => ({ ...prev, name: false, vpa: false }));
    setGenerated(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ name: true, vpa: true, amount: true });
    if (!isFormValid) return;

    const cleanName = name.trim();
    const cleanVpa = vpa.trim();
    const cleanAmount = formatUpiAmount(amount);
    const cleanNote = note.trim();
    const link = buildUpiLink({ vpa: cleanVpa, name: cleanName, amount: cleanAmount, note: cleanNote });

    setGenerated({ link, name: cleanName, vpa: cleanVpa, amount: cleanAmount, note: cleanNote });

    try {
      const [defaultsCaptured, updatedRecents] = await Promise.all([
        captureDefaults({ businessName: cleanName, vpa: cleanVpa }),
        saveRecentPayee({ name: cleanName, vpa: cleanVpa }),
      ]);
      saveLastUpiNote(cleanNote);
      setRecentPayees(updatedRecents);
      setSavedChip(defaultsCaptured || updatedRecents.length > 0);
    } catch {
      showToast('QR generated, but could not save recent payee locally.', { tone: 'error' });
    }
  };

  const inputClass =
    'mt-1 h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none';

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-5 lg:space-y-0">
      <form
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
        className="space-y-4 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5"
      >
        {recentPayees.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Recent payees
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
              {recentPayees.map((payee) => (
                <button
                  key={`${payee.vpa}-${payee.id ?? payee.lastUsedAt}`}
                  type="button"
                  onClick={() => handleSelectRecent(payee)}
                  className="inline-flex min-h-11 shrink-0 flex-col items-start justify-center rounded-xl border-[1.5px] border-slate-900/80 bg-[#CDEFD8]/45 px-3 py-1.5 text-left transition-transform duration-150 active:scale-95"
                >
                  <span className="max-w-[140px] truncate text-xs font-semibold text-slate-900">
                    {payee.name || payee.vpa}
                  </span>
                  <span className="max-w-[140px] truncate text-[11px] text-slate-600">
                    {payee.vpa}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="upi-name" className="text-sm font-semibold text-slate-900">
              Payee name
            </label>
            {prefilled.name && (
              <span className="text-xs font-medium text-slate-500">✎ from last time</span>
            )}
          </div>
          <input
            id="upi-name"
            type="text"
            autoComplete="organization"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (prefilled.name) setPrefilled((prev) => ({ ...prev, name: false }));
              setGenerated(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
            placeholder="e.g. Ram & Sons"
            aria-invalid={touched.name && Boolean(errors.name)}
            className={inputClass}
          />
          {touched.name && errors.name && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="upi-vpa" className="text-sm font-semibold text-slate-900">
              UPI ID (VPA)
            </label>
            {prefilled.vpa && (
              <span className="text-xs font-medium text-slate-500">✎ from last time</span>
            )}
          </div>
          <input
            id="upi-vpa"
            type="text"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={vpa}
            onChange={(event) => {
              setVpa(event.target.value);
              if (prefilled.vpa) setPrefilled((prev) => ({ ...prev, vpa: false }));
              setGenerated(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, vpa: true }))}
            placeholder="merchant@okaxis"
            aria-invalid={touched.vpa && Boolean(errors.vpa)}
            className={inputClass}
          />
          {touched.vpa && errors.vpa && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.vpa}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="upi-amount" className="block text-sm font-semibold text-slate-900">
            Amount (₹) <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input
            id="upi-amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setGenerated(null);
            }}
            onBlur={() => setTouched((prev) => ({ ...prev, amount: true }))}
            placeholder="Leave blank so payer enters amount"
            aria-invalid={touched.amount && Boolean(errors.amount)}
            className={inputClass}
          />
          {touched.amount && errors.amount && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="upi-note" className="text-sm font-semibold text-slate-900">
              Note <span className="font-normal text-slate-500">(optional)</span>
            </label>
            {prefilled.note && (
              <span className="text-xs font-medium text-slate-500">✎ from last time</span>
            )}
          </div>
          <input
            id="upi-note"
            type="text"
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              if (prefilled.note) setPrefilled((prev) => ({ ...prev, note: false }));
              setGenerated(null);
            }}
            placeholder="e.g. Invoice #104"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={!isFormValid}
          className="min-h-11 w-full rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
        >
          Generate UPI QR
        </button>

        {savedChip && (
          <p className="inline-flex items-center rounded-full border border-slate-900/15 bg-[#CDEFD8] px-2.5 py-1 text-xs font-medium text-slate-900">
            Saved on this device
          </p>
        )}
      </form>

      <UpiOutputCard generated={generated} />
    </div>
  );
}

import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { captureDefaults } from '../../storage/schema';
import { VcardForm } from './VcardForm';
import { VcardOutputCard, type GeneratedVcard } from './VcardOutputCard';
import { getVcardRecent, saveVcardRecent, type VcardRecentEntry } from './storage';
import {
  buildVCard,
  parseVcardFields,
  sanitizeFilename,
  toVcardPrefillFields,
  validateVcardInput,
  type VcardInput,
} from './vcard';

const EMPTY_VALUES: VcardInput = {
  name: '',
  org: '',
  title: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  note: '',
};

export function VcardTool() {
  const navigate = useNavigate();
  const [values, setValues] = useState<VcardInput>(() => ({ ...EMPTY_VALUES }));
  const [touched, setTouched] = useState(false);
  const [savedChip, setSavedChip] = useState(false);
  const [recent, setRecent] = useState<VcardRecentEntry[]>(() => getVcardRecent());
  const [generated, setGenerated] = useState<GeneratedVcard | null>(null);

  const errors = useMemo(() => validateVcardInput(values), [values]);

  const handleChange = <K extends keyof VcardInput>(field: K, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (errors.name || errors.phone || errors.email || errors.website) return;

    const label = values.name.trim();
    const vcard = buildVCard(values);
    const filename = sanitizeFilename(label);
    const fields = toVcardPrefillFields(values);

    setGenerated({ label, vcard, filename });
    setRecent(saveVcardRecent({ label, vcard, filename, fields }));

    void captureDefaults({
      businessName: values.org,
      phone: values.phone,
      address: values.address,
    })
      .then((changed) => {
        if (changed) setSavedChip(true);
      })
      .catch(() => {
        // Ignore auto-capture failures silently.
      });
  };

  const handleSelectRecent = (entry: VcardRecentEntry) => {
    const f = entry.fields ?? parseVcardFields(entry.vcard, entry.label);
    setValues({
      name: f.name || entry.label,
      org: f.company,
      title: f.title,
      phone: f.phone,
      email: f.email,
      website: f.website,
      address: f.address,
      note: f.note,
    });
    setTouched(false);
    setGenerated({
      label: entry.label,
      vcard: entry.vcard,
      filename: entry.filename,
    });
  };

  const handleCreateBusinessCard = () => {
    setTouched(true);
    if (errors.name || errors.phone || errors.email || errors.website) return;
    void navigate('/tool/business-card', {
      state: { prefillFields: toVcardPrefillFields(values) },
    });
  };

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-5 lg:space-y-0">
      <section className="space-y-4 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
        {recent.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recent</p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
              {recent.map((item) => (
                <button
                  key={item.vcard}
                  type="button"
                  onClick={() => handleSelectRecent(item)}
                  className="inline-flex min-h-10 shrink-0 items-center rounded-full border-[1.5px] border-slate-900/80 bg-[#E2D6FF]/45 px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {savedChip && (
          <p className="inline-flex items-center rounded-full border border-emerald-700/30 bg-[#CDEFD8]/75 px-3 py-1 text-xs font-semibold text-emerald-900">
            Saved on this device
          </p>
        )}

        <VcardForm
          values={values}
          errors={errors}
          touched={touched}
          onChange={handleChange}
          onBlur={() => setTouched(true)}
          onSubmit={handleSubmit}
          onCreateBusinessCard={handleCreateBusinessCard}
        />
      </section>

      <VcardOutputCard generated={generated} />
    </div>
  );
}

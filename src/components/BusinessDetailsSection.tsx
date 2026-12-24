import { useEffect, useState, type FormEvent } from 'react';
import { getBusinessDefaults, saveBusinessDefaults } from '../storage/schema';
import { useToast } from './Toast';

interface BusinessFormState {
  businessName: string;
  phone: string;
  vpa: string;
  gstin: string;
  address: string;
}

const EMPTY_FORM: BusinessFormState = {
  businessName: '',
  phone: '',
  vpa: '',
  gstin: '',
  address: '',
};

interface BusinessDetailsSectionProps {
  reloadToken: number;
}

export function BusinessDetailsSection({ reloadToken }: BusinessDetailsSectionProps) {
  const { showToast } = useToast();
  const [form, setForm] = useState<BusinessFormState>(EMPTY_FORM);
  const [hasSavedDefaults, setHasSavedDefaults] = useState(false);
  const [isEditing, setIsEditing] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const saved = await getBusinessDefaults();
      if (!active) return;
      const next: BusinessFormState = {
        businessName: saved.businessName ?? '',
        phone: saved.phone ?? '',
        vpa: saved.vpa ?? '',
        gstin: saved.gstin ?? '',
        address: saved.address ?? '',
      };
      setForm(next);
      const anyFilled = Object.values(next).some((value) => value.trim().length > 0);
      setHasSavedDefaults(anyFilled);
      setIsEditing(!anyFilled);
    };
    void load();
    return () => {
      active = false;
    };
  }, [reloadToken]);

  const handleFieldChange = (field: keyof BusinessFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await saveBusinessDefaults(form);
      const anyFilled = Object.values(form).some((value) => value.trim().length > 0);
      setHasSavedDefaults(anyFilled);
      if (anyFilled) setIsEditing(false);
      showToast('Saved on this device', { tone: 'success' });
    } catch {
      showToast('Could not save business details on this device.', { tone: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const fieldClasses =
    'mt-1 min-h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none disabled:bg-slate-100 disabled:text-slate-600';

  return (
    <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Business details</h2>
          <p className="text-xs text-slate-500">
            Optional. Auto-captured from tools and pre-filled next time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasSavedDefaults && (
            <span className="rounded-full border border-slate-900/15 bg-[#CDEFD8] px-2.5 py-1 text-xs font-medium text-slate-900">
              Saved on this device
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border-[1.5px] border-slate-900 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-50"
          >
            <span aria-hidden="true">✎</span>
            <span>{isEditing ? 'done' : 'edit'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={(event) => void handleSave(event)} className="mt-4 space-y-3">
        <div>
          <label htmlFor="biz-name" className="block text-sm font-medium text-slate-700">
            Business name
          </label>
          <input
            id="biz-name"
            type="text"
            disabled={!isEditing}
            value={form.businessName}
            onChange={(event) => handleFieldChange('businessName', event.target.value)}
            placeholder="Optional"
            className={fieldClasses}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="biz-phone" className="block text-sm font-medium text-slate-700">
              Phone number
            </label>
            <input
              id="biz-phone"
              type="tel"
              disabled={!isEditing}
              value={form.phone}
              onChange={(event) => handleFieldChange('phone', event.target.value)}
              placeholder="+91 98765 43210"
              className={fieldClasses}
            />
          </div>

          <div>
            <label htmlFor="biz-vpa" className="block text-sm font-medium text-slate-700">
              UPI ID (VPA)
            </label>
            <input
              id="biz-vpa"
              type="text"
              disabled={!isEditing}
              value={form.vpa}
              onChange={(event) => handleFieldChange('vpa', event.target.value)}
              placeholder="name@upi"
              className={fieldClasses}
            />
          </div>
        </div>

        <div>
          <label htmlFor="biz-gstin" className="block text-sm font-medium text-slate-700">
            GSTIN
          </label>
          <input
            id="biz-gstin"
            type="text"
            disabled={!isEditing}
            value={form.gstin}
            onChange={(event) => handleFieldChange('gstin', event.target.value)}
            placeholder="Optional"
            className={fieldClasses}
          />
        </div>

        <div>
          <label htmlFor="biz-address" className="block text-sm font-medium text-slate-700">
            Address
          </label>
          <textarea
            id="biz-address"
            rows={2}
            disabled={!isEditing}
            value={form.address}
            onChange={(event) => handleFieldChange('address', event.target.value)}
            placeholder="Optional"
            className={fieldClasses}
          />
        </div>

        {isEditing && (
          <button
            type="submit"
            disabled={isSaving}
            className="min-h-11 w-full rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:w-auto"
          >
            {isSaving ? 'Saving…' : 'Save details'}
          </button>
        )}
      </form>
    </section>
  );
}

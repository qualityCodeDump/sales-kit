import type { FormEvent } from 'react';
import type { VcardInput, VcardValidationErrors } from './vcard';

interface VcardFormProps {
  values: VcardInput;
  errors: VcardValidationErrors;
  touched: boolean;
  onChange: <K extends keyof VcardInput>(field: K, value: string) => void;
  onBlur: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCreateBusinessCard: () => void;
}

const INPUT_CLASS =
  'mt-1 h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none';

function FieldLabel({
  htmlFor,
  label,
  optional,
}: {
  htmlFor: string;
  label: string;
  optional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-900">
      {label} {optional && <span className="font-normal text-slate-500">(optional)</span>}
    </label>
  );
}

export function VcardForm({
  values,
  errors,
  touched,
  onChange,
  onBlur,
  onSubmit,
  onCreateBusinessCard,
}: VcardFormProps) {
  const hasErrors = Boolean(errors.name || errors.phone || errors.email || errors.website);

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3.5">
      <div>
        <FieldLabel htmlFor="vc-name" label="Full name" />
        <input
          id="vc-name"
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={(e) => onChange('name', e.target.value)}
          onBlur={onBlur}
          placeholder="Ram Kumar"
          aria-invalid={touched && Boolean(errors.name)}
          className={INPUT_CLASS}
        />
        {touched && errors.name && (
          <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
            {errors.name}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="vc-org" label="Company" optional />
          <input
            id="vc-org"
            type="text"
            autoComplete="organization"
            value={values.org ?? ''}
            onChange={(e) => onChange('org', e.target.value)}
            placeholder="Your Company"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <FieldLabel htmlFor="vc-title" label="Job title" optional />
          <input
            id="vc-title"
            type="text"
            autoComplete="organization-title"
            value={values.title ?? ''}
            onChange={(e) => onChange('title', e.target.value)}
            placeholder="Sales Manager"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="vc-phone" label="Phone" optional />
        <input
          id="vc-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={values.phone ?? ''}
          onChange={(e) => onChange('phone', e.target.value)}
          onBlur={onBlur}
          placeholder="+91 98765 43210"
          aria-invalid={touched && Boolean(errors.phone)}
          className={INPUT_CLASS}
        />
        {touched && errors.phone && (
          <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
            {errors.phone}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="vc-email" label="Email" optional />
          <input
            id="vc-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email ?? ''}
            onChange={(e) => onChange('email', e.target.value)}
            onBlur={onBlur}
            placeholder="ram@company.in"
            aria-invalid={touched && Boolean(errors.email)}
            className={INPUT_CLASS}
          />
          {touched && errors.email && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.email}
            </p>
          )}
        </div>
        <div>
          <FieldLabel htmlFor="vc-web" label="Website" optional />
          <input
            id="vc-web"
            type="url"
            inputMode="url"
            autoComplete="url"
            value={values.website ?? ''}
            onChange={(e) => onChange('website', e.target.value)}
            onBlur={onBlur}
            placeholder="example.com"
            aria-invalid={touched && Boolean(errors.website)}
            className={INPUT_CLASS}
          />
          {touched && errors.website && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {errors.website}
            </p>
          )}
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="vc-address" label="Address" optional />
        <input
          id="vc-address"
          type="text"
          autoComplete="street-address"
          value={values.address ?? ''}
          onChange={(e) => onChange('address', e.target.value)}
          placeholder="City, Country"
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <FieldLabel htmlFor="vc-note" label="Note" optional />
        <textarea
          id="vc-note"
          rows={2}
          value={values.note ?? ''}
          onChange={(e) => onChange('note', e.target.value)}
          placeholder="Optional note"
          className="mt-1 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={hasErrors}
        className="min-h-11 w-full rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
      >
        Generate vCard &amp; QR
      </button>

      <button
        type="button"
        onClick={onCreateBusinessCard}
        disabled={hasErrors}
        className="min-h-11 w-full rounded-xl border-[1.5px] border-slate-900/85 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
      >
        Create Business Card
      </button>
    </form>
  );
}

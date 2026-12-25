import type { FormEvent } from 'react';
import {
  QR_EXPORT_SIZES,
  QR_MODES,
  type QrExportSize,
  type QrMode,
  type WifiSecurity,
} from './qr';
import { QrWifiFields } from './QrWifiFields';

export interface QrFormValues {
  text: string;
  url: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiSecurity: WifiSecurity;
  wifiHidden: boolean;
  tel: string;
  mailTo: string;
  mailSubject: string;
  mailBody: string;
}

interface QrModeFormProps {
  mode: QrMode;
  values: QrFormValues;
  exportSize: QrExportSize;
  touched: boolean;
  valid: boolean;
  error?: string;
  prefilledPhone: boolean;
  onModeChange: (mode: QrMode) => void;
  onFieldChange: <K extends keyof QrFormValues>(field: K, value: QrFormValues[K]) => void;
  onBlur: () => void;
  onExportSizeChange: (size: QrExportSize) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const INPUT_CLASS =
  'h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none';

export function QrModeForm({
  mode,
  values,
  exportSize,
  touched,
  valid,
  error,
  prefilledPhone,
  onModeChange,
  onFieldChange,
  onBlur,
  onExportSizeChange,
  onSubmit,
}: QrModeFormProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div
        role="tablist"
        aria-label="QR code type"
        className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible"
      >
        {QR_MODES.map((tab) => {
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(tab.id)}
              className={`min-h-11 shrink-0 rounded-full border-[1.5px] px-4 text-xs font-semibold transition-transform duration-150 active:scale-95 ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-900/75 bg-white text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode === 'text' && (
        <div>
          <label htmlFor="qr-text" className="block text-sm font-semibold text-slate-900">
            Text content
          </label>
          <textarea
            id="qr-text"
            rows={4}
            value={values.text}
            onChange={(event) => onFieldChange('text', event.target.value)}
            onBlur={onBlur}
            placeholder="Enter any text, code, or message…"
            aria-invalid={touched && !valid}
            className="mt-1 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>
      )}

      {mode === 'url' && (
        <div>
          <label htmlFor="qr-url" className="block text-sm font-semibold text-slate-900">
            Website URL
          </label>
          <input
            id="qr-url"
            type="url"
            inputMode="url"
            value={values.url}
            onChange={(event) => onFieldChange('url', event.target.value)}
            onBlur={onBlur}
            placeholder="example.com or https://example.com"
            aria-invalid={touched && !valid}
            className={`mt-1 ${INPUT_CLASS}`}
          />
          <p className="mt-1 text-xs text-slate-500">Adds https:// automatically if omitted.</p>
        </div>
      )}

      {mode === 'wifi' && (
        <QrWifiFields
          ssid={values.wifiSsid}
          password={values.wifiPassword}
          security={values.wifiSecurity}
          hidden={values.wifiHidden}
          invalid={touched && !valid}
          inputClass={INPUT_CLASS}
          onSsidChange={(val) => onFieldChange('wifiSsid', val)}
          onPasswordChange={(val) => onFieldChange('wifiPassword', val)}
          onSecurityChange={(val) => onFieldChange('wifiSecurity', val)}
          onHiddenChange={(val) => onFieldChange('wifiHidden', val)}
          onBlur={onBlur}
        />
      )}

      {mode === 'tel' && (
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="qr-tel" className="text-sm font-semibold text-slate-900">
              Phone number
            </label>
            {prefilledPhone && (
              <span className="text-xs font-medium text-slate-500">✎ from last time</span>
            )}
          </div>
          <input
            id="qr-tel"
            type="tel"
            inputMode="tel"
            value={values.tel}
            onChange={(event) => onFieldChange('tel', event.target.value)}
            onBlur={onBlur}
            placeholder="+91 98765 43210"
            aria-invalid={touched && !valid}
            className={`mt-1 ${INPUT_CLASS}`}
          />
          <p className="mt-1 text-xs text-slate-500">
            Digits only in QR (no automatic country code added).
          </p>
        </div>
      )}

      {mode === 'mailto' && (
        <div className="space-y-3">
          <div>
            <label htmlFor="qr-mail-to" className="block text-sm font-semibold text-slate-900">
              Recipient email
            </label>
            <input
              id="qr-mail-to"
              type="email"
              inputMode="email"
              value={values.mailTo}
              onChange={(event) => onFieldChange('mailTo', event.target.value)}
              onBlur={onBlur}
              placeholder="sales@example.com"
              aria-invalid={touched && !valid}
              className={`mt-1 ${INPUT_CLASS}`}
            />
          </div>
          <div>
            <label htmlFor="qr-mail-subject" className="block text-sm font-semibold text-slate-900">
              Subject <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="qr-mail-subject"
              type="text"
              value={values.mailSubject}
              onChange={(event) => onFieldChange('mailSubject', event.target.value)}
              placeholder="Inquiry about your quote"
              className={`mt-1 ${INPUT_CLASS}`}
            />
          </div>
          <div>
            <label htmlFor="qr-mail-body" className="block text-sm font-semibold text-slate-900">
              Message <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="qr-mail-body"
              rows={3}
              value={values.mailBody}
              onChange={(event) => onFieldChange('mailBody', event.target.value)}
              placeholder="Hi, please share pricing details…"
              className="mt-1 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>
      )}

      {touched && !valid && error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
          Download size (px)
        </span>
        <div role="group" aria-label="Download size" className="grid grid-cols-3 gap-2">
          {QR_EXPORT_SIZES.map((size) => {
            const active = exportSize === size;
            return (
              <button
                key={size}
                type="button"
                aria-pressed={active}
                onClick={() => onExportSizeChange(size)}
                className={`min-h-11 rounded-xl border-[1.5px] text-xs font-semibold transition-colors ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-900/65 bg-white text-slate-800'
                }`}
              >
                {size}×{size}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={!valid}
        className="min-h-11 w-full rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
      >
        Generate QR Code
      </button>
    </form>
  );
}

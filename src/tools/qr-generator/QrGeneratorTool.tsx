import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { getBusinessDefaults } from '../../storage/schema';
import { QrModeForm, type QrFormValues } from './QrModeForm';
import { QrOutputCard, type GeneratedQr } from './QrOutputCard';
import {
  DEFAULT_QR_EXPORT_SIZE,
  buildMailtoPayload,
  buildTelPayload,
  buildTextPayload,
  buildUrlPayload,
  buildWifiPayload,
  formatRecentLabel,
  validateMailto,
  validateTel,
  validateText,
  validateUrl,
  validateWifi,
  type QrExportSize,
  type QrMode,
} from './qr';
import {
  getQrLastMode,
  getQrRecent,
  saveQrLastMode,
  saveQrRecentEntry,
  type QrRecentEntry,
} from './storage';

const INITIAL_VALUES: QrFormValues = {
  text: '',
  url: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiSecurity: 'WPA',
  wifiHidden: false,
  tel: '',
  mailTo: '',
  mailSubject: '',
  mailBody: '',
};

export function QrGeneratorTool() {
  const [mode, setMode] = useState<QrMode>(() => getQrLastMode());
  const [values, setValues] = useState<QrFormValues>(INITIAL_VALUES);
  const [exportSize, setExportSize] = useState<QrExportSize>(DEFAULT_QR_EXPORT_SIZE);
  const [touched, setTouched] = useState(false);
  const [prefilledPhone, setPrefilledPhone] = useState(false);
  const [recent, setRecent] = useState<QrRecentEntry[]>(() => getQrRecent());
  const [generated, setGenerated] = useState<GeneratedQr | null>(null);

  useEffect(() => {
    let active = true;
    const loadPhoneDefault = async () => {
      try {
        const defaults = await getBusinessDefaults();
        if (!active) return;
        const savedPhone = defaults.phone?.trim() ?? '';
        if (savedPhone) {
          setValues((prev) => (prev.tel ? prev : { ...prev, tel: savedPhone }));
          setPrefilledPhone(true);
        }
      } catch {
        // Ignore read errors — prefill is optional.
      }
    };
    void loadPhoneDefault();
    return () => {
      active = false;
    };
  }, []);

  const validation = useMemo(() => {
    if (mode === 'text') return validateText(values.text);
    if (mode === 'url') return validateUrl(values.url);
    if (mode === 'wifi') {
      return validateWifi({
        ssid: values.wifiSsid,
        password: values.wifiPassword,
        security: values.wifiSecurity,
        hidden: values.wifiHidden,
      });
    }
    if (mode === 'tel') return validateTel(values.tel);
    return validateMailto({
      to: values.mailTo,
      subject: values.mailSubject,
      body: values.mailBody,
    });
  }, [mode, values]);

  const handleModeChange = (nextMode: QrMode) => {
    setMode(nextMode);
    setTouched(false);
    saveQrLastMode(nextMode);
  };

  const handleFieldChange = <K extends keyof QrFormValues>(field: K, value: QrFormValues[K]) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'tel' && prefilledPhone) {
      setPrefilledPhone(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (!validation.valid) return;

    let payload = '';
    let label = '';

    if (mode === 'text') {
      payload = buildTextPayload(values.text);
      label = formatRecentLabel('text', payload);
    } else if (mode === 'url') {
      payload = buildUrlPayload(values.url);
      label = formatRecentLabel('url', payload);
    } else if (mode === 'wifi') {
      payload = buildWifiPayload({
        ssid: values.wifiSsid,
        password: values.wifiSecurity === 'None' ? '' : values.wifiPassword,
        security: values.wifiSecurity,
        hidden: values.wifiHidden,
      });
      label = formatRecentLabel('wifi', values.wifiSsid);
    } else if (mode === 'tel') {
      payload = buildTelPayload(values.tel);
      label = formatRecentLabel('tel', values.tel);
    } else {
      payload = buildMailtoPayload({
        to: values.mailTo,
        subject: values.mailSubject,
        body: values.mailBody,
      });
      label = formatRecentLabel('mailto', values.mailTo);
    }

    const nextGenerated: GeneratedQr = { mode, payload, label };
    setGenerated(nextGenerated);
    setRecent(saveQrRecentEntry({ mode, payload, label }));
    saveQrLastMode(mode);
  };

  const handleSelectRecent = (entry: QrRecentEntry) => {
    setMode(entry.mode);
    setTouched(false);
    setGenerated({ mode: entry.mode, payload: entry.payload, label: entry.label });
    saveQrLastMode(entry.mode);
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
                  key={item.payload}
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

        <QrModeForm
          mode={mode}
          values={values}
          exportSize={exportSize}
          touched={touched}
          valid={validation.valid}
          error={validation.error}
          prefilledPhone={prefilledPhone}
          onModeChange={handleModeChange}
          onFieldChange={handleFieldChange}
          onBlur={() => setTouched(true)}
          onExportSizeChange={setExportSize}
          onSubmit={handleSubmit}
        />
      </section>

      <QrOutputCard generated={generated} exportSize={exportSize} />
    </div>
  );
}

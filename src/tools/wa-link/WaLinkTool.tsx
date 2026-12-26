import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getBusinessDefaults } from '../../storage/schema';
import { WaOutputCard, type GeneratedWaLink } from './WaOutputCard';
import { WaTemplatePicker } from './WaTemplatePicker';
import {
  getRecentWaNumbers,
  getWaDefaultCountry,
  saveRecentWaNumber,
  saveWaDefaultCountry,
  type RecentWaNumber,
} from './storage';
import { COUNTRY_CODES, applyTemplateVars, buildWaLink, validateWaPhone } from './wa';

interface WaRouteState {
  templateBody?: string;
  templateName?: string;
}

export function WaLinkTool() {
  const location = useLocation();
  const navigate = useNavigate();
  const [countryCode, setCountryCode] = useState<string>(() => getWaDefaultCountry());
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [touchedPhone, setTouchedPhone] = useState(false);
  const [prefilledPhone, setPrefilledPhone] = useState(false);
  const [recentNumbers, setRecentNumbers] = useState<RecentWaNumber[]>(() => getRecentWaNumbers());
  const [generated, setGenerated] = useState<GeneratedWaLink | null>(null);

  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedTemplateBody, setSelectedTemplateBody] = useState<string | null>(null);
  const [varName, setVarName] = useState('');
  const [varCompany, setVarCompany] = useState('');
  const [varAmount, setVarAmount] = useState('');

  useEffect(() => {
    const state = location.state as WaRouteState | null;
    if (state?.templateBody && typeof state.templateBody === 'string') {
      setSelectedTemplateBody(state.templateBody);
      setMessage(state.templateBody);
      setGenerated(null);
      void navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  useEffect(() => {
    let active = true;
    const loadDefaults = async () => {
      const defaults = await getBusinessDefaults();
      if (!active) return;
      const savedPhone = defaults.phone?.trim() ?? '';
      if (savedPhone) {
        setPhone(savedPhone);
        setPrefilledPhone(true);
      }
    };
    void loadDefaults();
    return () => {
      active = false;
    };
  }, []);

  const phoneCheck = useMemo(() => validateWaPhone(phone, countryCode), [phone, countryCode]);

  const handleToggleTemplates = () => {
    setShowTemplates((prev) => !prev);
  };

  const handlePickTemplate = (body: string) => {
    setSelectedTemplateBody(body);
    setMessage(applyTemplateVars(body, { name: varName, company: varCompany, amount: varAmount }));
    setShowTemplates(false);
    setGenerated(null);
  };

  const handleMergeVarChange = (field: 'name' | 'company' | 'amount', value: string) => {
    const nextVars = {
      name: field === 'name' ? value : varName,
      company: field === 'company' ? value : varCompany,
      amount: field === 'amount' ? value : varAmount,
    };
    if (field === 'name') setVarName(value);
    if (field === 'company') setVarCompany(value);
    if (field === 'amount') setVarAmount(value);
    if (selectedTemplateBody !== null) {
      setMessage(applyTemplateVars(selectedTemplateBody, nextVars));
    }
    setGenerated(null);
  };

  const handleSelectRecent = (item: RecentWaNumber) => {
    setPhone(`+${item.digits}`);
    setPrefilledPhone(false);
    setTouchedPhone(false);
    setGenerated(null);
  };

  const handleCountryChange = (nextCode: string) => {
    setCountryCode(nextCode);
    saveWaDefaultCountry(nextCode);
    setGenerated(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouchedPhone(true);
    if (!phoneCheck.valid) return;

    const cleanMessage = message.trim();
    const url = buildWaLink({
      digits: `+${phoneCheck.digits}`,
      message: cleanMessage,
      defaultCountry: countryCode,
    });
    setGenerated({ url, digits: phoneCheck.digits, message: cleanMessage });
    setRecentNumbers(saveRecentWaNumber(phoneCheck.digits));
  };

  const inputClass =
    'h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none';

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-5 lg:space-y-0">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5"
      >
        {recentNumbers.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Recent numbers
            </p>
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
              {recentNumbers.map((item) => (
                <button
                  key={item.digits}
                  type="button"
                  onClick={() => handleSelectRecent(item)}
                  className="inline-flex min-h-10 shrink-0 items-center rounded-full border-[1.5px] border-slate-900/80 bg-[#BFE3FF]/45 px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
                >
                  {item.label ? `${item.label} · +${item.digits}` : `+${item.digits}`}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="wa-phone" className="text-sm font-semibold text-slate-900">
              WhatsApp number
            </label>
            {prefilledPhone && (
              <span className="text-xs font-medium text-slate-500">✎ from last time</span>
            )}
          </div>
          <div className="mt-1 flex gap-2">
            <label htmlFor="wa-country" className="sr-only">
              Country code
            </label>
            <select
              id="wa-country"
              value={countryCode}
              onChange={(event) => handleCountryChange(event.target.value)}
              className="h-11 shrink-0 rounded-xl border-[1.5px] border-slate-900/80 bg-white px-2.5 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:outline-none"
            >
              {COUNTRY_CODES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>

            <input
              id="wa-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                if (prefilledPhone) setPrefilledPhone(false);
                setGenerated(null);
              }}
              onBlur={() => setTouchedPhone(true)}
              placeholder="98765 43210 or +91…"
              aria-invalid={touchedPhone && !phoneCheck.valid}
              className={inputClass}
            />
          </div>
          {touchedPhone && !phoneCheck.valid && phoneCheck.error && (
            <p role="alert" className="mt-1 text-xs font-medium text-rose-600">
              {phoneCheck.error}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="wa-message" className="text-sm font-semibold text-slate-900">
              Pre-filled message <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <button
              type="button"
              onClick={handleToggleTemplates}
              aria-expanded={showTemplates}
              className="inline-flex min-h-9 items-center rounded-full border-[1.5px] border-slate-900 bg-[#E2D6FF]/60 px-3 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
            >
              Pick template
            </button>
          </div>

          <WaTemplatePicker
            showPicker={showTemplates}
            selectedTemplateBody={selectedTemplateBody}
            varName={varName}
            varCompany={varCompany}
            varAmount={varAmount}
            onPickTemplate={handlePickTemplate}
            onMergeVarChange={handleMergeVarChange}
          />

          <textarea
            id="wa-message"
            rows={4}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (selectedTemplateBody !== null) setSelectedTemplateBody(null);
              setGenerated(null);
            }}
            placeholder="Hi, sharing the quote we discussed…"
            className="w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={!phoneCheck.valid}
          className="min-h-11 w-full rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
        >
          Generate WhatsApp Link
        </button>
      </form>

      <WaOutputCard generated={generated} />
    </div>
  );
}

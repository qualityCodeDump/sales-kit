import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { AnyTemplate, TemplatesLang } from '../../shared/templateStore';

const TEMPLATES_LANG_KEY = 'prefs.templatesLang';

function readLangPref(): TemplatesLang {
  try {
    return window.localStorage.getItem(TEMPLATES_LANG_KEY) === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

function writeLangPref(lang: TemplatesLang): void {
  try {
    window.localStorage.setItem(TEMPLATES_LANG_KEY, lang);
  } catch {
    // Ignore storage errors.
  }
}

function getDisplayBody(tpl: AnyTemplate, lang: TemplatesLang): string {
  if (tpl.kind === 'custom') return tpl.body;
  return lang === 'hi' ? tpl.body_hi : tpl.body_en;
}

interface WaTemplatePickerProps {
  showPicker: boolean;
  selectedTemplateBody: string | null;
  varName: string;
  varCompany: string;
  varAmount: string;
  onPickTemplate: (body: string) => void;
  onMergeVarChange: (field: 'name' | 'company' | 'amount', value: string) => void;
}

export function WaTemplatePicker({
  showPicker,
  selectedTemplateBody,
  varName,
  varCompany,
  varAmount,
  onPickTemplate,
  onMergeVarChange,
}: WaTemplatePickerProps) {
  const [lang, setLang] = useState<TemplatesLang>(() => readLangPref());
  const [templates, setTemplates] = useState<AnyTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!showPicker) return;
    let active = true;
    const loadTemplates = async () => {
      if (!loaded) setLoading(true);
      try {
        const mod = await import('../../shared/templateStore');
        const all = await mod.getAllTemplates();
        if (active) {
          setTemplates(all);
          setLoaded(true);
        }
      } catch {
        if (active) {
          setTemplates([]);
          setLoaded(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadTemplates();
    return () => {
      active = false;
    };
  }, [showPicker, loaded]);

  const handleLangToggle = (nextLang: TemplatesLang) => {
    setLang(nextLang);
    writeLangPref(nextLang);
  };

  const filteredTemplates = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [
      ...templates.filter((item) => item.kind === 'custom'),
      ...templates.filter((item) => item.kind === 'builtin'),
    ];
    if (!q) return sorted;
    return sorted.filter((tpl) => {
      const body = getDisplayBody(tpl, lang).toLowerCase();
      return (
        tpl.name.toLowerCase().includes(q) ||
        body.includes(q) ||
        (tpl.kind === 'builtin' && tpl.category.toLowerCase().includes(q))
      );
    });
  }, [lang, query, templates]);

  return (
    <>
      {showPicker && (
        <div className="space-y-2.5 rounded-xl border-[1.5px] border-slate-900/20 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <label htmlFor="wa-tpl-search" className="sr-only">
              Search templates
            </label>
            <input
              id="wa-tpl-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates…"
              className="h-9 min-w-0 flex-1 rounded-lg border border-slate-900/35 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
            <div
              role="group"
              aria-label="Template language"
              className="grid h-9 shrink-0 grid-cols-2 rounded-lg border border-slate-900/60 bg-white p-0.5"
            >
              <button
                type="button"
                onClick={() => handleLangToggle('en')}
                aria-pressed={lang === 'en'}
                className={`rounded px-2 text-[11px] font-semibold ${
                  lang === 'en' ? 'bg-indigo-600 text-white' : 'text-slate-700'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLangToggle('hi')}
                aria-pressed={lang === 'hi'}
                className={`rounded px-2 text-[11px] font-semibold ${
                  lang === 'hi' ? 'bg-indigo-600 text-white' : 'text-slate-700'
                }`}
              >
                हिं
              </button>
            </div>
          </div>

          {loading ? (
            <p className="py-2 text-center text-xs text-slate-500">Loading templates…</p>
          ) : filteredTemplates.length === 0 ? (
            <p className="text-xs text-slate-600">
              No matching templates. Manage templates in{' '}
              <Link to="/tool/templates" className="font-semibold text-indigo-600 underline">
                Message Template Manager
              </Link>
              .
            </p>
          ) : (
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-0.5">
              {filteredTemplates.map((tpl) => {
                const body = getDisplayBody(tpl, lang);
                const key = tpl.kind === 'custom' ? `custom-${tpl.id}` : tpl.id;
                const badge = tpl.kind === 'custom' ? 'Custom' : tpl.category;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onPickTemplate(body)}
                    className="flex min-h-11 w-full flex-col items-start rounded-xl border-[1.5px] border-slate-900/75 bg-white px-3 py-2 text-left transition-transform duration-150 active:scale-[0.99]"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-slate-900">
                        {tpl.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {badge}
                      </span>
                    </div>
                    <span className="mt-0.5 line-clamp-1 text-xs text-slate-500">{body}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex justify-end">
            <Link
              to="/tool/templates"
              className="text-[11px] font-semibold text-indigo-600 underline"
            >
              Manage custom templates →
            </Link>
          </div>
        </div>
      )}

      {selectedTemplateBody !== null && (
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-900/15 bg-[#E2D6FF]/25 p-2.5">
          <div>
            <label htmlFor="wa-var-name" className="block text-[11px] font-medium text-slate-600">
              {'{name}'}
            </label>
            <input
              id="wa-var-name"
              type="text"
              value={varName}
              onChange={(event) => onMergeVarChange('name', event.target.value)}
              placeholder="Raj"
              className="mt-0.5 h-9 w-full rounded-lg border border-slate-900/40 bg-white px-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="wa-var-company" className="block text-[11px] font-medium text-slate-600">
              {'{company}'}
            </label>
            <input
              id="wa-var-company"
              type="text"
              value={varCompany}
              onChange={(event) => onMergeVarChange('company', event.target.value)}
              placeholder="Acme"
              className="mt-0.5 h-9 w-full rounded-lg border border-slate-900/40 bg-white px-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="wa-var-amount" className="block text-[11px] font-medium text-slate-600">
              {'{amount}'}
            </label>
            <input
              id="wa-var-amount"
              type="text"
              value={varAmount}
              onChange={(event) => onMergeVarChange('amount', event.target.value)}
              placeholder="500"
              className="mt-0.5 h-9 w-full rounded-lg border border-slate-900/40 bg-white px-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>
      )}
    </>
  );
}

import { useState } from 'react';
import {
  extractTemplateVars,
  getTemplateDisplayBody,
  type AnyTemplate,
  type CustomTemplate,
  type TemplateCategory,
  type TemplatesLang,
} from '../../shared/templateStore';

const CATEGORY_BADGE_CLASSES: Record<TemplateCategory, string> = {
  Account: 'bg-[#E2D6FF]/75 text-slate-900',
  Payments: 'bg-[#CDEFD8]/85 text-slate-900',
  Orders: 'bg-[#FFD9CC]/85 text-slate-900',
  Shipping: 'bg-[#BFE3FF]/85 text-slate-900',
  Appointments: 'bg-[#FFF0B3]/85 text-slate-900',
  Travel: 'bg-[#D6E4FF]/85 text-slate-900',
  Billing: 'bg-[#FFD6E8]/85 text-slate-900',
  Loyalty: 'bg-[#E6F5C9]/85 text-slate-900',
  Support: 'bg-[#E2E8F0]/90 text-slate-900',
};

interface TemplateCardProps {
  template: AnyTemplate;
  lang: TemplatesLang;
  onCopy: (body: string) => void;
  onUseInWhatsApp: (body: string, name: string) => void;
  onEdit?: (template: CustomTemplate) => void;
  onDelete?: (template: CustomTemplate) => void;
}

export function TemplateCard({
  template,
  lang,
  onCopy,
  onUseInWhatsApp,
  onEdit,
  onDelete,
}: TemplateCardProps) {
  const [expanded, setExpanded] = useState(false);
  const body = getTemplateDisplayBody(template, lang);
  const vars = extractTemplateVars(body);
  const preview = body.replace(/\s+/g, ' ').trim();
  const badgeClass =
    template.kind === 'custom'
      ? 'bg-indigo-100 text-indigo-900'
      : CATEGORY_BADGE_CLASSES[template.category];
  const badgeLabel = template.kind === 'custom' ? 'Custom' : template.category;

  return (
    <article className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900">{template.name}</h3>
            <span
              className={`inline-flex items-center rounded-full border border-slate-900/25 px-2.5 py-0.5 text-[11px] font-semibold ${badgeClass}`}
            >
              {badgeLabel}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {vars.length === 0 ? 'No variables' : `${vars.length} ${vars.length === 1 ? 'variable' : 'variables'}`}
            {template.kind === 'builtin' ? ` · ${lang === 'hi' ? 'हिंदी' : 'English'}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="min-h-9 shrink-0 rounded-full border border-slate-900/35 bg-slate-50 px-3 text-xs font-semibold text-slate-700"
        >
          {expanded ? 'Hide' : 'Preview'}
        </button>
      </div>

      {expanded ? (
        <p className="mt-2.5 whitespace-pre-line rounded-xl border border-slate-900/15 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">
          {body}
        </p>
      ) : (
        <p className="mt-2 line-clamp-1 text-sm text-slate-600">{preview}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onUseInWhatsApp(body, template.name)}
          className="min-h-11 flex-1 rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-3 text-xs font-semibold text-white transition-transform duration-150 active:scale-[0.99] sm:flex-none sm:px-4"
        >
          Use in WhatsApp
        </button>
        <button
          type="button"
          onClick={() => onCopy(body)}
          className="min-h-11 rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
        >
          Copy body
        </button>
        {template.kind === 'custom' && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(template)}
            className="min-h-11 rounded-xl border-[1.5px] border-slate-900/75 bg-[#FFF0B3]/50 px-3.5 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-[0.99]"
          >
            Edit
          </button>
        )}
        {template.kind === 'custom' && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(template)}
            className="min-h-11 rounded-xl border-[1.5px] border-rose-700/75 bg-rose-50 px-3.5 text-xs font-semibold text-rose-800 transition-transform duration-150 active:scale-[0.99]"
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

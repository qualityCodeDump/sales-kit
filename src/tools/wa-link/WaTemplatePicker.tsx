import { Link } from 'react-router-dom';
import type { SavedWaTemplate } from './storage';

interface WaTemplatePickerProps {
  showPicker: boolean;
  templates: SavedWaTemplate[];
  selectedTemplateBody: string | null;
  varName: string;
  varCompany: string;
  varAmount: string;
  onPickTemplate: (template: SavedWaTemplate) => void;
  onMergeVarChange: (field: 'name' | 'company' | 'amount', value: string) => void;
}

export function WaTemplatePicker({
  showPicker,
  templates,
  selectedTemplateBody,
  varName,
  varCompany,
  varAmount,
  onPickTemplate,
  onMergeVarChange,
}: WaTemplatePickerProps) {
  return (
    <>
      {showPicker && (
        <div className="space-y-2 rounded-xl border-[1.5px] border-slate-900/20 bg-slate-50 p-3">
          {templates.length === 0 ? (
            <p className="text-xs text-slate-600">
              No saved templates yet. Add reusable scripts in{' '}
              <Link to="/tool/templates" className="font-semibold text-indigo-600 underline">
                Message Template Manager
              </Link>
              .
            </p>
          ) : (
            <div className="space-y-1.5">
              {templates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onPickTemplate(tpl)}
                  className="flex min-h-11 w-full flex-col items-start rounded-xl border-[1.5px] border-slate-900/75 bg-white px-3 py-2 text-left transition-transform duration-150 active:scale-[0.99]"
                >
                  <span className="text-xs font-semibold text-slate-900">{tpl.title}</span>
                  <span className="line-clamp-1 text-xs text-slate-500">{tpl.body}</span>
                </button>
              ))}
            </div>
          )}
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
              placeholder="₹500"
              className="mt-0.5 h-9 w-full rounded-lg border border-slate-900/40 bg-white px-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>
        </div>
      )}
    </>
  );
}

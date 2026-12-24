import { useRef, type FormEvent, type RefObject } from 'react';
import { TEMPLATE_NAME_MAX } from '../../shared/templateStore';

const QUICK_VARS = ['{name}', '{company}', '{amount}'] as const;

interface CustomTemplateFormProps {
  name: string;
  body: string;
  editingId: number | null;
  saving: boolean;
  nameInputRef: RefObject<HTMLInputElement | null>;
  onNameChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancelEdit: () => void;
}

export function CustomTemplateForm({
  name,
  body,
  editingId,
  saving,
  nameInputRef,
  onNameChange,
  onBodyChange,
  onSubmit,
  onCancelEdit,
}: CustomTemplateFormProps) {
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const canSave = name.trim().length > 0 && body.trim().length > 0 && !saving;

  const handleInsertVar = (token: string) => {
    const el = bodyRef.current;
    if (!el) {
      onBodyChange(body ? `${body} ${token}` : token);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const next = `${body.slice(0, start)}${token}${body.slice(end)}`;
    onBodyChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + token.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4 sm:p-5 lg:sticky lg:top-20 lg:self-start"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-900">
          {editingId !== null ? 'Edit custom template' : 'New custom template'}
        </h2>
        {editingId !== null && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="min-h-9 rounded-full border-[1.5px] border-slate-900/70 bg-white px-3 text-xs font-semibold text-slate-800 transition-transform duration-150 active:scale-95"
          >
            Cancel
          </button>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="tpl-name" className="text-sm font-semibold text-slate-900">
            Template name
          </label>
          <span className="text-xs text-slate-500">
            {name.length}/{TEMPLATE_NAME_MAX}
          </span>
        </div>
        <input
          ref={nameInputRef}
          id="tpl-name"
          type="text"
          maxLength={TEMPLATE_NAME_MAX}
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="e.g. Quote follow-up"
          className="mt-1 h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="tpl-body" className="block text-sm font-semibold text-slate-900">
          Message body
        </label>
        <textarea
          ref={bodyRef}
          id="tpl-body"
          rows={5}
          value={body}
          onChange={(event) => onBodyChange(event.target.value)}
          placeholder="Hi {name}, sharing the quote from {company} for ₹{amount}…"
          className="w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
        />
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-xs text-slate-500">Insert:</span>
          {QUICK_VARS.map((token) => (
            <button
              key={token}
              type="button"
              onClick={() => handleInsertVar(token)}
              className="min-h-8 rounded-full border-[1.5px] border-slate-900/75 bg-[#E2D6FF]/50 px-2.5 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
            >
              {token}
            </button>
          ))}
          <span className="text-xs text-slate-500">or any {'{token}'}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={!canSave}
        className="min-h-11 w-full rounded-xl border-[1.5px] border-indigo-600 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-transform duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
      >
        {saving
          ? 'Saving…'
          : editingId !== null
            ? 'Save changes'
            : 'Save custom template'}
      </button>

      <p className="text-xs text-slate-500">
        Custom templates stay on this device only. Built-in templates are read-only.
      </p>
    </form>
  );
}

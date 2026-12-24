import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../components/Toast';
import {
  BUILTIN_TEMPLATES,
  createCustomTemplate,
  deleteCustomTemplate,
  getTemplateDisplayBody,
  getTemplatesLang,
  listCustomTemplates,
  restoreCustomTemplate,
  setTemplatesLang,
  updateCustomTemplate,
  type CustomTemplate,
  type TemplatesLang,
} from '../../shared/templateStore';
import { CustomTemplateForm } from './CustomTemplateForm';
import { TemplateCard } from './TemplateCard';
import { TemplateFilters, type CategoryFilter } from './TemplateFilters';

export function TemplatesTool() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [lang, setLang] = useState<TemplatesLang>(() => getTemplatesLang());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([]);
  const [loadingCustom, setLoadingCustom] = useState(true);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState('');
  const [formBody, setFormBody] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const items = await listCustomTemplates();
        if (active) setCustomTemplates(items);
      } catch {
        if (active) setCustomTemplates([]);
      } finally {
        if (active) setLoadingCustom(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const refreshCustom = async () => {
    const items = await listCustomTemplates();
    setCustomTemplates(items);
  };

  const handleLangChange = (nextLang: TemplatesLang) => {
    setLang(nextLang);
    setTemplatesLang(nextLang);
  };

  const normalizedQuery = search.trim().toLowerCase();

  const filteredCustom = useMemo(() => {
    if (category !== 'All') return [];
    if (!normalizedQuery) return customTemplates;
    return customTemplates.filter(
      (tpl) =>
        tpl.name.toLowerCase().includes(normalizedQuery) ||
        tpl.body.toLowerCase().includes(normalizedQuery)
    );
  }, [category, customTemplates, normalizedQuery]);

  const filteredBuiltins = useMemo(() => {
    return BUILTIN_TEMPLATES.filter((tpl) => {
      if (category !== 'All' && tpl.category !== category) return false;
      if (!normalizedQuery) return true;
      const activeBody = getTemplateDisplayBody(tpl, lang).toLowerCase();
      return (
        tpl.name.toLowerCase().includes(normalizedQuery) ||
        tpl.category.toLowerCase().includes(normalizedQuery) ||
        activeBody.includes(normalizedQuery) ||
        tpl.body_en.toLowerCase().includes(normalizedQuery) ||
        tpl.body_hi.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [category, lang, normalizedQuery]);

  const handleResetForm = () => {
    setEditingId(null);
    setFormName('');
    setFormBody('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formName.trim() || !formBody.trim()) return;
    setSaving(true);
    try {
      if (editingId !== null) {
        await updateCustomTemplate(editingId, { name: formName, body: formBody });
        showToast('Template updated', { tone: 'success' });
      } else {
        await createCustomTemplate({ name: formName, body: formBody });
        showToast('Custom template saved', { tone: 'success' });
      }
      await refreshCustom();
      handleResetForm();
    } catch {
      showToast('Could not save template', { tone: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (template: CustomTemplate) => {
    setEditingId(template.id);
    setFormName(template.name);
    setFormBody(template.body);
    nameInputRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (template: CustomTemplate) => {
    try {
      const deleted = await deleteCustomTemplate(template.id);
      if (editingId === template.id) handleResetForm();
      await refreshCustom();
      if (deleted) {
        showToast('Template deleted', {
          actionLabel: 'Undo',
          durationMs: 5000,
          onAction: () => {
            void (async () => {
              await restoreCustomTemplate(deleted);
              await refreshCustom();
              showToast('Template restored', { tone: 'success' });
            })();
          },
        });
      }
    } catch {
      showToast('Could not delete template', { tone: 'error' });
    }
  };

  const handleCopy = async (body: string) => {
    try {
      await navigator.clipboard.writeText(body);
      showToast('Copied template body', { tone: 'success' });
    } catch {
      showToast('Copy failed — select and copy manually', { tone: 'error' });
    }
  };

  const handleUseInWhatsApp = (body: string, name: string) => {
    navigate('/tool/wa-link', {
      state: { templateBody: body, templateName: name },
    });
  };

  const focusCreateForm = () => {
    handleResetForm();
    nameInputRef.current?.focus();
  };

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-5 lg:space-y-0">
      <CustomTemplateForm
        name={formName}
        body={formBody}
        editingId={editingId}
        saving={saving}
        nameInputRef={nameInputRef}
        onNameChange={setFormName}
        onBodyChange={setFormBody}
        onSubmit={(event) => void handleSubmit(event)}
        onCancelEdit={handleResetForm}
      />

      <div className="space-y-4">
        <TemplateFilters
          search={search}
          lang={lang}
          category={category}
          onSearchChange={setSearch}
          onLangChange={handleLangChange}
          onCategoryChange={setCategory}
        />

        {category === 'All' && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-sm font-bold text-slate-900">
                Your custom templates{' '}
                <span className="font-medium text-slate-500">({filteredCustom.length})</span>
              </h2>
            </div>

            {!loadingCustom && customTemplates.length === 0 ? (
              <div className="rounded-2xl border-[1.5px] border-dashed border-slate-900/40 bg-white p-5 text-center">
                <p className="text-sm font-semibold text-slate-900">No custom templates yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Save your own WhatsApp scripts with {'{name}'}, {'{company}'}, or {'{amount}'}.
                </p>
                <button
                  type="button"
                  onClick={focusCreateForm}
                  className="mt-3 min-h-11 rounded-xl border-[1.5px] border-slate-900 bg-[#E2D6FF]/65 px-4 text-xs font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
                >
                  Create your first template
                </button>
              </div>
            ) : filteredCustom.length === 0 && !loadingCustom ? (
              <p className="rounded-2xl border-[1.5px] border-slate-900/20 bg-white p-4 text-xs text-slate-500">
                No custom templates match “{search.trim()}”.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredCustom.map((tpl) => (
                  <TemplateCard
                    key={`custom-${tpl.id}`}
                    template={tpl}
                    lang={lang}
                    onCopy={(body) => void handleCopy(body)}
                    onUseInWhatsApp={handleUseInWhatsApp}
                    onEdit={handleEdit}
                    onDelete={(item) => void handleDelete(item)}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-slate-900">
              Built-in templates{' '}
              <span className="font-medium text-slate-500">({filteredBuiltins.length})</span>
            </h2>
            <span className="text-xs text-slate-500">Read-only</span>
          </div>

          {filteredBuiltins.length === 0 ? (
            <div className="rounded-2xl border-[1.5px] border-slate-900/20 bg-white p-5 text-center">
              <p className="text-sm font-semibold text-slate-900">No matching built-in templates</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                }}
                className="mt-2 min-h-10 rounded-full border-[1.5px] border-slate-900/70 bg-white px-4 text-xs font-semibold text-slate-800"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredBuiltins.map((tpl) => (
                <TemplateCard
                  key={tpl.id}
                  template={tpl}
                  lang={lang}
                  onCopy={(body) => void handleCopy(body)}
                  onUseInWhatsApp={handleUseInWhatsApp}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

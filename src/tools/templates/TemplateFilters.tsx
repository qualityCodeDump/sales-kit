import {
  TEMPLATE_CATEGORIES,
  type TemplateCategory,
  type TemplatesLang,
} from '../../shared/templateStore';

export type CategoryFilter = 'All' | TemplateCategory;

interface TemplateFiltersProps {
  search: string;
  lang: TemplatesLang;
  category: CategoryFilter;
  onSearchChange: (value: string) => void;
  onLangChange: (lang: TemplatesLang) => void;
  onCategoryChange: (category: CategoryFilter) => void;
}

export function TemplateFilters({
  search,
  lang,
  category,
  onSearchChange,
  onLangChange,
  onCategoryChange,
}: TemplateFiltersProps) {
  return (
    <section className="space-y-3 rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <label htmlFor="tpl-search" className="sr-only">
            Search templates
          </label>
          <input
            id="tpl-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search templates by name or message…"
            className="h-11 w-full rounded-xl border-[1.5px] border-slate-900/80 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div
          role="group"
          aria-label="Template language"
          className="grid h-11 shrink-0 grid-cols-2 rounded-xl border-[1.5px] border-slate-900/85 bg-slate-50 p-0.5"
        >
          <button
            type="button"
            onClick={() => onLangChange('en')}
            aria-pressed={lang === 'en'}
            className={`rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              lang === 'en' ? 'bg-indigo-600 text-white' : 'text-slate-700'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onLangChange('hi')}
            aria-pressed={lang === 'hi'}
            className={`rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              lang === 'hi' ? 'bg-indigo-600 text-white' : 'text-slate-700'
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Template categories"
        className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible"
      >
        {(['All', ...TEMPLATE_CATEGORIES] as CategoryFilter[]).map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onCategoryChange(cat)}
              className={`min-h-10 shrink-0 rounded-full border-[1.5px] px-3.5 text-xs font-semibold transition-transform duration-150 active:scale-95 ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-900/60 bg-white text-slate-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </section>
  );
}

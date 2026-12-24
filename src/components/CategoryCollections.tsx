import { CATEGORY_STYLES } from '../categoryStyles';
import { ToolIcon } from '../icons';
import { CATEGORIES, type Category } from '../tools/registry';

interface CategoryCollectionsProps {
  counts: Map<Category, number>;
  selectedCategory: Category | 'All';
  onSelectCategory: (category: Category) => void;
}

export function CategoryCollections({
  counts,
  selectedCategory,
  onSelectCategory,
}: CategoryCollectionsProps) {
  return (
    <section aria-labelledby="collections-heading" className="space-y-2.5">
      <h2
        id="collections-heading"
        className="text-xs font-semibold uppercase tracking-wider text-slate-600"
      >
        Collections
      </h2>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {CATEGORIES.map((category) => {
          const style = CATEGORY_STYLES[category];
          const count = counts.get(category) ?? 0;
          const isSelected = selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              aria-pressed={isSelected}
              className="flex h-[84px] flex-col overflow-hidden rounded-2xl border-[1.5px] border-slate-900 bg-white text-left transition-transform duration-150 active:scale-[0.98]"
            >
              <span aria-hidden="true" className={`h-1.5 w-full shrink-0 ${style.stripClass}`} />
              <div className="flex flex-1 flex-col justify-between px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-900/15 ${style.tileClass}`}
                  >
                    <ToolIcon name={style.icon} className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {count} {count === 1 ? 'tool' : 'tools'}
                  </span>
                </div>
                <span className="truncate text-sm font-semibold leading-tight text-slate-900">
                  {category}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

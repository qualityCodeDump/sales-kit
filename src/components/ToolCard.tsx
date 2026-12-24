import { Link } from 'react-router-dom';
import { CATEGORY_STYLES } from '../categoryStyles';
import { ToolIcon, UiIcon } from '../icons';
import type { ToolEntry } from '../tools/registry';

interface ToolCardProps {
  tool: ToolEntry;
  isFavorite: boolean;
  onToggleFavorite: (slug: string) => void;
}

export function ToolCard({ tool, isFavorite, onToggleFavorite }: ToolCardProps) {
  const style = CATEGORY_STYLES[tool.category];

  return (
    <article className="relative flex flex-col rounded-2xl border-[1.5px] border-slate-900/85 bg-white transition-transform duration-150 active:scale-[0.99]">
      <Link to={`/tool/${tool.slug}`} className="flex flex-1 flex-col gap-2.5 rounded-2xl p-3.5 pr-13">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-900/15 ${style.tileClass}`}
          >
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900">{tool.name}</h3>
            <p className="text-xs text-slate-500">{tool.category}</p>
          </div>
        </div>
        <p className="line-clamp-2 text-sm leading-snug text-slate-600">{tool.description}</p>
      </Link>

      <button
        type="button"
        onClick={() => onToggleFavorite(tool.slug)}
        aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
        aria-pressed={isFavorite}
        className={`absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full transition-transform duration-150 active:scale-95 ${
          isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700'
        }`}
      >
        <UiIcon name={isFavorite ? 'star-filled' : 'star'} className="h-5 w-5" />
      </button>
    </article>
  );
}

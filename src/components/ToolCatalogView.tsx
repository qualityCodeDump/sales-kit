import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_STYLES } from '../categoryStyles';
import { ToolIcon, UiIcon } from '../icons';
import { CATEGORIES, TOOLS, type Category, type ToolEntry } from '../tools/registry';
import { BrandMark } from './AppNav';
import { CategoryCollections } from './CategoryCollections';
import { ToolCard } from './ToolCard';

interface ToolCatalogViewProps {
  mode: 'home' | 'favorites';
  searchQuery: string;
  onSearchChange: (value: string) => void;
  favorites: string[];
  recentSlugs: string[];
  onToggleFavorite: (slug: string) => void;
}

export function ToolCatalogView({
  mode,
  searchQuery,
  onSearchChange,
  favorites,
  recentSlugs,
  onToggleFavorite,
}: ToolCatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);

  const sourceTools = useMemo(
    () => (mode === 'favorites' ? TOOLS.filter((tool) => favorites.includes(tool.slug)) : TOOLS),
    [mode, favorites]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<Category, number>();
    for (const category of CATEGORIES) counts.set(category, 0);
    for (const tool of TOOLS) counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1);
    return counts;
  }, []);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return sourceTools.filter((tool) => {
      const matchesCategory = selectedCategory === 'All' || tool.category === selectedCategory;
      const matchesQuery =
        query.length === 0 ||
        tool.name.toLowerCase().includes(query) ||
        tool.category.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [sourceTools, selectedCategory, searchQuery]);

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((slug) => TOOLS.find((tool) => tool.slug === slug))
        .filter((tool): tool is ToolEntry => tool !== undefined),
    [favorites]
  );

  const recentTools = useMemo(
    () =>
      recentSlugs
        .map((slug) => TOOLS.find((tool) => tool.slug === slug))
        .filter((tool): tool is ToolEntry => tool !== undefined)
        .slice(0, 6),
    [recentSlugs]
  );

  const isSearching = searchQuery.trim().length > 0;
  const showCollections = mode === 'home' && selectedCategory === 'All' && !isSearching;

  const focusSearch = () => {
    mobileSearchRef.current?.focus();
    mobileSearchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const countLabel = (n: number) => `${n} ${n === 1 ? 'tool' : 'tools'}`;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact mobile top bar (≤64px) */}
      <div className="flex h-14 items-center justify-between gap-2 sm:hidden">
        <Link to="/" className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900">
          <BrandMark />
          <span>SalesKit</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={focusSearch}
            aria-label="Focus search"
            className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white text-slate-900 transition-transform duration-150 active:scale-95"
          >
            <UiIcon name="search" className="h-[18px] w-[18px]" />
          </button>
          <Link
            to={mode === 'home' ? '/favorites' : '/settings'}
            aria-label={mode === 'home' ? 'Open favorites' : 'Open settings'}
            className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white text-amber-500 transition-transform duration-150 active:scale-95"
          >
            <UiIcon name={mode === 'home' ? 'star-filled' : 'settings'} className="h-[18px] w-[18px]" />
          </Link>
        </div>
      </div>

      {/* SEO h1 kept in DOM, compact single line */}
      <h1 className="truncate text-sm font-medium text-slate-600 sm:text-base sm:font-semibold sm:text-slate-900">
        {mode === 'home' ? 'Sales tools for small business India' : 'Favorites'}
      </h1>

      {/* Mobile full-width crisp pill search (44px tall) */}
      <div className="sm:hidden">
        <label htmlFor="mobile-tool-search" className="sr-only">
          Search tools
        </label>
        <div className="relative">
          <UiIcon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          />
          <input
            ref={mobileSearchRef}
            id="mobile-tool-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search tools…"
            className="h-11 w-full rounded-full border-[1.5px] border-slate-900 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Category pill chips */}
      <div
        role="group"
        aria-label="Filter by category"
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {(['All', ...CATEGORIES] as const).map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              aria-pressed={active}
              className={`min-h-10 shrink-0 rounded-full border-[1.5px] px-3.5 text-sm font-medium transition-transform duration-150 active:scale-95 ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-900/80 bg-white text-slate-900 hover:bg-slate-50'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Back pill when a specific category is selected */}
      {selectedCategory !== 'All' && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border-[1.5px] border-slate-900 bg-white px-3.5 text-sm font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
          >
            <span aria-hidden="true">←</span>
            <span>All collections</span>
          </button>
          <span className="text-sm font-semibold text-slate-900">
            {selectedCategory}{' '}
            <span className="font-normal text-slate-500">· {countLabel(filteredTools.length)}</span>
          </span>
        </div>
      )}

      {/* Collections grid — hidden when filtering by category or searching */}
      {showCollections && (
        <CategoryCollections
          counts={categoryCounts}
          selectedCategory={selectedCategory}
          onSelectCategory={(category) => setSelectedCategory(category)}
        />
      )}

      {/* Quick rows (only on unfiltered Home) */}
      {showCollections && favoriteTools.length > 0 && (
        <section aria-labelledby="favorites-row-heading" className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 id="favorites-row-heading" className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Favorites
            </h2>
            <Link to="/favorites" className="text-xs font-semibold text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-0.5">
            {favoriteTools.map((tool) => {
              const style = CATEGORY_STYLES[tool.category];
              return (
                <Link
                  key={tool.slug}
                  to={`/tool/${tool.slug}`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border-[1.5px] border-slate-900/85 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-lg border border-slate-900/15 ${style.tileClass}`}>
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </span>
                  <span>{tool.name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {showCollections && recentTools.length > 0 && (
        <section aria-labelledby="recent-row-heading" className="space-y-2">
          <h2 id="recent-row-heading" className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            Recently used
          </h2>
          <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0">
            {recentTools.map((tool) => {
              const style = CATEGORY_STYLES[tool.category];
              return (
                <Link
                  key={tool.slug}
                  to={`/tool/${tool.slug}`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border-[1.5px] border-slate-900/85 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-900 transition-transform duration-150 active:scale-95"
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-900/15 ${style.tileClass}`}>
                    <ToolIcon name={tool.icon} className="h-4 w-4" />
                  </span>
                  <span>{tool.name}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Tool cards grid */}
      <section aria-label={mode === 'home' ? 'Tools' : 'Favorite tools'} className="space-y-2.5">
        {selectedCategory === 'All' && (
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            {isSearching
              ? `Results (${filteredTools.length})`
              : mode === 'favorites'
                ? `Saved (${filteredTools.length})`
                : `All tools (${filteredTools.length})`}
          </h2>
        )}

        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-6 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {mode === 'favorites' && favorites.length === 0
                ? 'No favorites yet'
                : 'No matching tools'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {mode === 'favorites' && favorites.length === 0
                ? 'Tap the star on any tool card to pin it here.'
                : 'Try another search term or pick a different category.'}
            </p>
            {mode === 'favorites' && favorites.length === 0 && (
              <Link
                to="/"
                className="mt-4 inline-flex min-h-11 items-center rounded-full border-[1.5px] border-indigo-600 bg-indigo-600 px-5 text-sm font-medium text-white"
              >
                Browse all tools
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.slug}
                tool={tool}
                isFavorite={favorites.includes(tool.slug)}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

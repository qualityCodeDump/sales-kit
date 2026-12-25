import { Suspense, lazy, useEffect, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_STYLES } from '../categoryStyles';
import { SeoContentSection } from '../components/SeoContentSection';
import { ToolIcon, UiIcon } from '../icons';
import { applyRouteMeta } from '../seo/meta';
import { buildFaqSchema, buildSoftwareAppSchema } from '../seo/schema';
import type { ToolSeoContent } from '../seo/types';
import { getToolBySlug, type ToolEntry } from '../tools/registry';

const lazyCache = new Map<string, LazyExoticComponent<ComponentType>>();

function getLazyToolComponent(tool: ToolEntry): LazyExoticComponent<ComponentType> {
  const existing = lazyCache.get(tool.slug);
  if (existing) return existing;
  const created = lazy(tool.component);
  lazyCache.set(tool.slug, created);
  return created;
}

interface ToolPageProps {
  favorites: string[];
  onToggleFavorite: (slug: string) => void;
  onVisitTool: (slug: string) => void;
}

export function ToolPage({ favorites, onToggleFavorite, onVisitTool }: ToolPageProps) {
  const { slug = '' } = useParams();
  const tool = getToolBySlug(slug);
  const [seoContent, setSeoContent] = useState<ToolSeoContent | null>(null);

  useEffect(() => {
    if (tool) {
      onVisitTool(tool.slug);
    }
  }, [tool, onVisitTool]);

  useEffect(() => {
    if (!tool) {
      setSeoContent(null);
      applyRouteMeta({
        title: 'Tool Not Found — SalesKit',
        description: 'The requested tool could not be found on SalesKit.',
        pathname: `/tool/${slug}`,
        indexable: false,
      });
      return;
    }

    if (!tool.isBuilt) {
      setSeoContent(null);
      applyRouteMeta({
        title: `${tool.seo.title} — Coming Soon`,
        description: tool.seo.description,
        pathname: `/tool/${tool.slug}`,
        indexable: false,
      });
      return;
    }

    let active = true;
    applyRouteMeta({
      title: tool.seo.title,
      description: tool.seo.description,
      pathname: `/tool/${tool.slug}`,
      indexable: true,
      jsonLd: [
        buildSoftwareAppSchema({
          name: tool.name,
          description: tool.seo.description,
          pathname: `/tool/${tool.slug}`,
        }),
      ],
    });

    void import('../seo/toolSeoData').then((mod) => {
      if (!active) return;
      const content = mod.TOOL_SEO_DATA[tool.slug] ?? null;
      setSeoContent(content);
      if (content) {
        applyRouteMeta({
          title: tool.seo.title,
          description: tool.seo.description,
          pathname: `/tool/${tool.slug}`,
          indexable: true,
          jsonLd: [
            buildSoftwareAppSchema({
              name: tool.name,
              description: tool.seo.description,
              pathname: `/tool/${tool.slug}`,
            }),
            buildFaqSchema(content.faqs),
          ],
        });
      }
    });

    return () => {
      active = false;
    };
  }, [tool, slug]);

  if (!tool) {
    return (
      <div className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-6 text-center">
        <h1 className="text-lg font-semibold text-slate-900">Tool not found</h1>
        <p className="mt-1 text-sm text-slate-500">
          We couldn&apos;t find a tool for &ldquo;{slug}&rdquo;.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex min-h-11 items-center rounded-full border-[1.5px] border-indigo-600 bg-indigo-600 px-5 text-sm font-semibold text-white"
        >
          Back to all tools
        </Link>
      </div>
    );
  }

  const LazyTool = getLazyToolComponent(tool);
  const isFavorite = favorites.includes(tool.slug);
  const style = CATEGORY_STYLES[tool.category];

  return (
    <div className="space-y-4 pt-2 sm:pt-0">
      <div className="flex flex-col gap-3">
        <Link
          to="/"
          className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full border-[1.5px] border-slate-900 bg-white px-3.5 text-sm font-semibold text-slate-900 transition-transform duration-150 active:scale-95"
        >
          <UiIcon name="back" className="h-4 w-4" />
          <span>All tools</span>
        </Link>

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-slate-900/20 ${style.tileClass}`}
            >
              <ToolIcon name={tool.icon} className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                {tool.seo.h1}
              </h1>
              <p className="text-sm text-slate-600">{tool.description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(tool.slug)}
            aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
            aria-pressed={isFavorite}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white transition-transform duration-150 active:scale-95 ${
              isFavorite ? 'text-amber-500' : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            <UiIcon name={isFavorite ? 'star-filled' : 'star'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-6 text-sm text-slate-500">
            Loading tool…
          </div>
        }
      >
        <LazyTool />
      </Suspense>

      <SeoContentSection
        aboutHeading="About this tool"
        about={seoContent?.about}
        howToUse={seoContent?.howToUse}
        faqs={seoContent?.faqs}
        relatedSlugs={tool.relatedSlugs}
      />

      <p className="text-xs text-slate-500">
        Runs locally in your browser. Your data stays on this device.
      </p>
    </div>
  );
}

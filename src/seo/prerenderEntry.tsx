import { renderToStaticMarkup } from 'react-dom/server';
import { Link, MemoryRouter } from 'react-router-dom';
import { CATEGORY_STYLES } from '../categoryStyles';
import { AppNav } from '../components/AppNav';
import { SeoContentSection } from '../components/SeoContentSection';
import { SiteFooter } from '../components/SiteFooter';
import { ToolCatalogView } from '../components/ToolCatalogView';
import { ToolIcon, UiIcon } from '../icons';
import { HOME_ABOUT, HOME_DESCRIPTION, HOME_FAQS, HOME_TITLE } from './homeSeo';
import { buildFaqSchema, buildSoftwareAppSchema } from './schema';
import { OG_IMAGE_PATH, SITE_NAME, SITE_URL, absoluteUrl } from './siteConfig';
import { TOOL_SEO_DATA } from './toolSeoData';
import { TOOLS, type ToolEntry } from '../tools/registry';

export interface PrerenderRoute {
  pathname: string;
  outputRelativePath: string;
  title: string;
  description: string;
  indexable: boolean;
  priority?: string;
  jsonLd: Record<string, unknown>[];
  kind: 'home' | 'favorites' | 'settings' | 'tool';
  tool?: ToolEntry;
}

export { OG_IMAGE_PATH, SITE_NAME, SITE_URL, TOOLS, absoluteUrl };

export function getPrerenderRoutes(): PrerenderRoute[] {
  const routes: PrerenderRoute[] = [
    {
      pathname: '/',
      outputRelativePath: 'index.html',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      indexable: true,
      priority: '1.0',
      jsonLd: [
        buildSoftwareAppSchema({
          name: 'SalesKit — Sales Tools for Small Business India',
          description: HOME_DESCRIPTION,
          pathname: '/',
        }),
        buildFaqSchema(HOME_FAQS),
      ],
      kind: 'home',
    },
    {
      pathname: '/favorites',
      outputRelativePath: 'favorites/index.html',
      title: 'Favorites — SalesKit',
      description: 'Your pinned favorite SalesKit tools saved locally on this device.',
      indexable: false,
      jsonLd: [],
      kind: 'favorites',
    },
    {
      pathname: '/settings',
      outputRelativePath: 'settings/index.html',
      title: 'Settings — SalesKit',
      description: 'Manage local business details, JSON backups, and device storage for SalesKit.',
      indexable: false,
      jsonLd: [],
      kind: 'settings',
    },
  ];

  for (const tool of TOOLS) {
    const pathname = `/tool/${tool.slug}`;
    if (tool.isBuilt) {
      const content = TOOL_SEO_DATA[tool.slug];
      const schemas: Record<string, unknown>[] = [
        buildSoftwareAppSchema({
          name: tool.name,
          description: tool.seo.description,
          pathname,
        }),
      ];
      if (content) {
        schemas.push(buildFaqSchema(content.faqs));
      }
      routes.push({
        pathname,
        outputRelativePath: `tool/${tool.slug}/index.html`,
        title: tool.seo.title,
        description: tool.seo.description,
        indexable: true,
        priority: '0.8',
        jsonLd: schemas,
        kind: 'tool',
        tool,
      });
    } else {
      routes.push({
        pathname,
        outputRelativePath: `tool/${tool.slug}/index.html`,
        title: `${tool.seo.title} — Coming Soon`,
        description: tool.seo.description,
        indexable: false,
        jsonLd: [],
        kind: 'tool',
        tool,
      });
    }
  }

  return routes;
}

function noop(): void {
  // Static prerender placeholder callback.
}

function PrerenderBody({ route }: { route: PrerenderRoute }) {
  if (route.kind === 'home') {
    return (
      <div className="space-y-4">
        <ToolCatalogView
          mode="home"
          searchQuery=""
          onSearchChange={noop}
          favorites={[]}
          recentSlugs={[]}
          onToggleFavorite={noop}
        />
        <SeoContentSection
          aboutHeading="About these tools"
          about={HOME_ABOUT}
          faqs={HOME_FAQS}
        />
      </div>
    );
  }

  if (route.kind === 'favorites') {
    return (
      <ToolCatalogView
        mode="favorites"
        searchQuery=""
        onSearchChange={noop}
        favorites={[]}
        recentSlugs={[]}
        onToggleFavorite={noop}
      />
    );
  }

  if (route.kind === 'settings') {
    return (
      <div className="mx-auto max-w-2xl space-y-4 pt-2 sm:pt-0">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="text-sm text-slate-600">
            Your data stays on this device. No account, no cloud sync.
          </p>
        </div>
        <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">Local backup &amp; preferences</h2>
          <p className="mt-1 text-sm text-slate-600">
            Manage saved business details, export or import JSON backups, or clear device data.
          </p>
        </section>
      </div>
    );
  }

  const tool = route.tool!;
  const style = CATEGORY_STYLES[tool.category];
  const content = tool.isBuilt ? TOOL_SEO_DATA[tool.slug] : undefined;

  return (
    <div className="space-y-4 pt-2 sm:pt-0">
      <div className="flex flex-col gap-3">
        <Link
          to="/"
          className="inline-flex min-h-9 w-fit items-center gap-1.5 rounded-full border-[1.5px] border-slate-900 bg-white px-3.5 text-sm font-semibold text-slate-900"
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
            aria-label={`Add ${tool.name} to favorites`}
            aria-pressed={false}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-slate-900 bg-white text-slate-400"
          >
            <UiIcon name="star" className="h-5 w-5" />
          </button>
        </div>
      </div>

      {tool.isBuilt ? (
        <div className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-6 text-sm text-slate-600">
          Interactive {tool.name} runs locally in your browser with no signup.
        </div>
      ) : (
        <div className="lg:grid lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-5">
          <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-5">
            <p className="text-sm font-semibold text-indigo-600">Coming soon</p>
            <p className="mt-2 text-sm text-slate-600">
              This tool is part of the app shell and has not been built yet. It will run fully
              offline with zero signup once ready.
            </p>
            <div className="mt-5">
              <button
                type="button"
                disabled
                className="min-h-11 w-full cursor-not-allowed rounded-xl border-[1.5px] border-indigo-600/50 bg-indigo-600/50 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Coming soon
              </button>
            </div>
          </section>
          <aside className="mt-4 rounded-2xl border-[1.5px] border-dashed border-slate-900/40 bg-white/75 p-6 text-center text-sm text-slate-500 lg:mt-0 lg:self-start">
            Output preview will appear here on this device.
          </aside>
        </div>
      )}

      <SeoContentSection
        aboutHeading="About this tool"
        about={content?.about}
        howToUse={content?.howToUse}
        faqs={content?.faqs}
        relatedSlugs={tool.relatedSlugs}
      />

      <p className="text-xs text-slate-500">
        Runs locally in your browser. Your data stays on this device.
      </p>
    </div>
  );
}

export function renderRouteHtml(route: PrerenderRoute): string {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[route.pathname]}>
      <div className="relative min-h-dvh text-slate-900">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(155deg,#e0f2fe_0%,#ede9fe_52%,#fce7f3_100%)]"
        />
        <AppNav searchQuery="" onSearchChange={noop} />
        <main className="main-bottom-pad mx-auto w-full max-w-2xl px-4 pt-2 sm:max-w-3xl sm:px-6 sm:pt-6 lg:max-w-5xl lg:px-8">
          <PrerenderBody route={route} />
          <SiteFooter />
        </main>
      </div>
    </MemoryRouter>
  );
}

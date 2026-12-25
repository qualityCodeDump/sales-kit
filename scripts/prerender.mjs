import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SSR_DIR = path.join(ROOT, '.ssr');
const SITE_URL = (process.env.SITE_URL || 'https://sales-kit.rahsut413.workers.dev').replace(
  /\/+$/,
  ''
);

function escapeAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function safeJsonLd(schema) {
  return JSON.stringify(schema).replaceAll('</', '<\\/');
}

function buildHeadBlock(route, { absoluteUrl, OG_IMAGE_PATH, SITE_NAME }) {
  const canonicalUrl = absoluteUrl(route.pathname);
  const ogImage = absoluteUrl(OG_IMAGE_PATH);
  const lines = [
    `<title>${escapeText(route.title)}</title>`,
    `<meta name="description" content="${escapeAttr(route.description)}" />`,
    `<meta name="robots" content="${route.indexable ? 'index, follow' : 'noindex, follow'}" />`,
  ];

  if (route.indexable) {
    lines.push(`<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`);
  }

  lines.push(
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeAttr(route.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(route.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeAttr(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(route.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(ogImage)}" />`
  );

  for (const schema of route.jsonLd) {
    lines.push(`<script type="application/ld+json">${safeJsonLd(schema)}</script>`);
  }

  return lines.join('\n    ');
}

function buildSitemapXml(routes, absoluteUrl, lastmod) {
  const indexable = routes.filter((route) => route.indexable);
  const entries = indexable
    .map((route) => {
      const loc = escapeText(absoluteUrl(route.pathname));
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        '    <changefreq>monthly</changefreq>',
        `    <priority>${route.priority ?? '0.8'}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n');
}

function buildRobotsTxt(siteUrl) {
  const crawlers = [
    '*',
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-SearchBot',
    'PerplexityBot',
    'Google-Extended',
    'CCBot',
  ];
  const blocks = crawlers.map((agent) => `User-agent: ${agent}\nAllow: /`).join('\n\n');
  return `${blocks}\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

function buildLlmsTxt(tools, siteUrl) {
  const toolLines = tools.map((tool) => {
    const suffix = tool.isBuilt ? '' : ' (coming soon)';
    return `- [${tool.name}](${siteUrl}/tool/${tool.slug}): ${tool.description}${suffix}`;
  });
  return [
    '# SalesKit',
    '',
    '> Free, offline-first sales tools for small businesses in India. No signup, no backend; data stays on device.',
    '',
    `Base URL: ${siteUrl}`,
    '',
    '## Tools',
    ...toolLines,
    '',
    '## Optional',
    `- [Home](${siteUrl}/): Browse all SalesKit tools. All tools run locally in the browser.`,
    '',
  ].join('\n');
}

async function main() {
  try {
    await build({
      root: ROOT,
      logLevel: 'silent',
      define: {
        __SITE_URL__: JSON.stringify(SITE_URL),
      },
      build: {
        ssr: 'src/seo/prerenderEntry.tsx',
        outDir: '.ssr',
        emptyOutDir: true,
        rollupOptions: {
          output: {
            format: 'es',
            entryFileNames: 'prerenderEntry.mjs',
          },
        },
      },
    });

    const entryUrl = pathToFileURL(path.join(SSR_DIR, 'prerenderEntry.mjs')).href;
    const mod = await import(entryUrl);
    const routes = mod.getPrerenderRoutes();
    const templatePath = path.join(DIST_DIR, 'index.html');
    const template = fs.readFileSync(templatePath, 'utf8');
    const seoBlockPattern = /<!--SEO_HEAD_START-->[\s\S]*?<!--SEO_HEAD_END-->/;
    const rootDivPattern = /<div id="root"><\/div>/;

    if (!seoBlockPattern.test(template)) {
      throw new Error('Missing SEO_HEAD_START/SEO_HEAD_END markers in dist/index.html');
    }
    if (!rootDivPattern.test(template)) {
      throw new Error('Missing <div id="root"></div> in dist/index.html');
    }

    for (const route of routes) {
      const headHtml = buildHeadBlock(route, mod);
      const bodyHtml = mod.renderRouteHtml(route);
      const html = template
        .replace(seoBlockPattern, headHtml)
        .replace(rootDivPattern, () => `<div id="root">${bodyHtml}</div>`);

      const outPath = path.join(DIST_DIR, route.outputRelativePath);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, html, 'utf8');
    }

    const lastmod = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(
      path.join(DIST_DIR, 'sitemap.xml'),
      buildSitemapXml(routes, mod.absoluteUrl, lastmod),
      'utf8'
    );
    fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), buildRobotsTxt(SITE_URL), 'utf8');
    fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), buildLlmsTxt(mod.TOOLS, SITE_URL), 'utf8');

    console.log(
      `Prerendered ${routes.length} routes + sitemap.xml + robots.txt + llms.txt (${SITE_URL})`
    );
  } finally {
    fs.rmSync(SSR_DIR, { recursive: true, force: true });
  }
}

await main();

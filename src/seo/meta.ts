import { OG_IMAGE_PATH, SITE_NAME, absoluteUrl } from './siteConfig';

export interface RouteMetaInput {
  title: string;
  description: string;
  pathname: string;
  indexable: boolean;
  jsonLd?: Record<string, unknown>[];
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonical(url: string | null): void {
  const existing = document.head.querySelector('link[rel="canonical"]');
  if (!url) {
    existing?.remove();
    return;
  }
  let link = existing;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function setJsonLd(schemas: Record<string, unknown>[]): void {
  document.head.querySelectorAll('script[data-saleskit-ld="true"]').forEach((node) => node.remove());
  for (const schema of schemas) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.saleskitLd = 'true';
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }
}

export function applyRouteMeta({
  title,
  description,
  pathname,
  indexable,
  jsonLd = [],
}: RouteMetaInput): void {
  const url = absoluteUrl(pathname);
  const ogImage = absoluteUrl(OG_IMAGE_PATH);

  document.title = title;
  setMetaTag('name', 'description', description);
  setMetaTag('name', 'robots', indexable ? 'index, follow' : 'noindex, follow');
  setCanonical(indexable ? url : null);

  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:type', 'website');
  setMetaTag('property', 'og:url', url);
  setMetaTag('property', 'og:image', ogImage);

  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', ogImage);

  setJsonLd(jsonLd);
}

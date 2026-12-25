declare const __SITE_URL__: string;

export const DEFAULT_SITE_URL = 'https://sales-kit.rahsut413.workers.dev';

/**
 * Single configurable site origin for canonical links, OpenGraph URLs,
 * JSON-LD, sitemap.xml, robots.txt, and llms.txt.
 */
export const SITE_URL: string = (
  typeof __SITE_URL__ === 'string' && __SITE_URL__
    ? __SITE_URL__
    : DEFAULT_SITE_URL
).replace(/\/+$/, '');

export const SITE_NAME = 'SalesKit';
export const OG_IMAGE_PATH = '/pwa-512x512.png';

export function absoluteUrl(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${normalized === '/' ? '/' : normalized.replace(/\/+$/, '')}`;
}

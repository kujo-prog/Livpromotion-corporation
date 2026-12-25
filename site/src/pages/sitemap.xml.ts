import type { APIRoute } from 'astro';
import { SITE } from '../site';

// 検索エンジンに見せるページの一覧。ページを増やしたら、ここに足す。
const pages = [
  { path: '/', priority: '1.0' },
  { path: '/services', priority: '0.9' },
  { path: '/company', priority: '0.7' },
  { path: '/contact', priority: '0.8' },
  { path: '/privacy-policy', priority: '0.3' },
  { path: '/security-policy', priority: '0.3' },
];

export const GET: APIRoute = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages
      .map(
        (p) =>
          `  <url><loc>${SITE.url}${p.path === '/' ? '/' : p.path}</loc><lastmod>${lastmod}</lastmod><priority>${p.priority}</priority></url>\n`,
      )
      .join('') +
    '</urlset>\n';
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

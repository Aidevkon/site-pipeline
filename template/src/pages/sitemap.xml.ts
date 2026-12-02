import type { APIRoute } from 'astro';

/** Only pages that actually exist are listed. An EN page that does not exist must not be advertised. */
const pages = [
  { path: '/', en: true },
  { path: '/menu', en: false },
  { path: '/story', en: false },
  { path: '/private', en: false },
  { path: '/contact', en: false },
  { path: '/reserve', en: false },
];

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://www.ipaliabytina.gr');
  const today = new Date().toISOString().slice(0, 10);

  const urls = pages.flatMap((p) => {
    const entries = [{ loc: new URL(p.path, base).href, lang: 'el' }];
    if (p.en) entries.push({ loc: new URL('/en' + (p.path === '/' ? '/' : p.path), base).href, lang: 'en' });
    return entries;
  });

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

import site from '../data/site.json';
import {
  published, pathOf, byDateDesc, dateOf,
  type Lang, type AnyEntry, type Kind,
} from './content';

const esc = (value: string): string => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;');

export async function feedXml(lang: Lang): Promise<string> {
  const items = byDateDesc(await published('blog', lang));
  const feedPath = lang === 'es' ? '/feed.xml' : '/en/feed.xml';
  const homePath = lang === 'es' ? '/' : '/en/';
  const title = lang === 'es' ? 'guajilodev, artículos de José Tovar' : 'guajilodev, writing by José Tovar';
  const description = lang === 'es'
    ? 'Sistemas en producción, seguridad e IA aplicada. Escritos a mano, con ejemplos'
    : 'Production systems, security, and applied AI. Written by hand, with examples';
  const lastBuild = items.length > 0 ? (dateOf(items[0]) ?? new Date(0)).toUTCString() : new Date(0).toUTCString();

  const entries = items.map((entry) => {
    const url = `${site.domain}${pathOf('blog', entry)}`;
    return `    <item>
      <title>${esc(entry.data.title)}</title>
      <link>${esc(url)}</link>
      <guid isPermaLink="true">${esc(url)}</guid>
      <description>${esc(entry.data.description)}</description>
      <pubDate>${(dateOf(entry) ?? new Date(0)).toUTCString()}</pubDate>
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(title)}</title>
    <link>${site.domain}${homePath}</link>
    <description>${esc(description)}</description>
    <language>${lang}</language>
    <atom:link href="${site.domain}${feedPath}" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${lastBuild}</lastBuildDate>
${entries}
  </channel>
</rss>
`;
}

type SitemapEntry = { entry: AnyEntry; kind: Kind };

export async function sitemapXml(): Promise<string> {
  const [posts, cases, pages] = await Promise.all([
    published('blog'), published('cases'), published('pages'),
  ]);
  const all: SitemapEntry[] = [
    ...posts.map((entry) => ({ entry, kind: 'blog' as Kind })),
    ...cases.map((entry) => ({ entry, kind: 'cases' as Kind })),
    ...pages.map((entry) => ({ entry, kind: 'pages' as Kind })),
  ];
  const byKey = new Map(
    all.map(({ entry, kind }) => [`${entry.data.lang}:${entry.data.translationKey}`, { entry, kind }]),
  );

  const urls = all.map(({ entry, kind }) => {
    const path = pathOf(kind, entry);
    const loc = esc(`${site.domain}${path}`);
    const other = byKey.get(`${entry.data.lang === 'es' ? 'en' : 'es'}:${entry.data.translationKey}`);
    const alternates = other
      ? `    <xhtml:link rel="alternate" hreflang="${other.entry.data.lang}" href="${esc(`${site.domain}${pathOf(other.kind, other.entry)}`)}"/>\n`
      : '';
    return `  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="${entry.data.lang}" href="${loc}"/>
${alternates}  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

export const robotsTxt = (): string =>
  `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`;

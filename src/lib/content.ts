import { getCollection, type CollectionEntry } from 'astro:content';

export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export type Kind = 'blog' | 'cases' | 'pages';
export type BlogEntry = CollectionEntry<'blog'>;
export type CaseEntry = CollectionEntry<'cases'>;
export type PageEntry = CollectionEntry<'pages'>;
export type AnyEntry = BlogEntry | CaseEntry | PageEntry;

const pathPrefix: Record<Kind, Record<Lang, string>> = {
  blog: { es: '/blog/', en: '/en/blog/' },
  cases: { es: '/casos/', en: '/en/case-studies/' },
  pages: { es: '/', en: '/en/' },
};

export const slugOf = (entry: AnyEntry): string => entry.id.split('/').pop()!;

export function pathOf(kind: Kind, entry: AnyEntry): string {
  const slug = slugOf(entry);
  if (kind === 'pages' && ['inicio', 'home'].includes(slug)) return pathPrefix.pages[entry.data.lang];
  return `${pathPrefix[kind][entry.data.lang]}${slug}/`;
}

export const sitePath = (kind: Kind, lang: Lang): string => pathPrefix[kind][lang];

export const dateOf = (entry: AnyEntry): Date | undefined =>
  'date' in entry.data ? entry.data.date : undefined;

export async function published<K extends Kind>(kind: K, lang?: Lang): Promise<CollectionEntry<K>[]> {
  const entries = await getCollection(kind);
  return entries.filter((entry) => !entry.data.draft && (!lang || entry.data.lang === lang));
}

/** The other language of an entry, found by translationKey (never by filename). */
export function pairOf<T extends AnyEntry>(entry: T, entries: T[]): T | undefined {
  return entries.find(
    (other) =>
      other.data.lang !== entry.data.lang && other.data.translationKey === entry.data.translationKey,
  );
}

export function byDateDesc(entries: BlogEntry[]): BlogEntry[] {
  return [...entries].sort(
    (a, b) => (dateOf(b)?.getTime() ?? 0) - (dateOf(a)?.getTime() ?? 0),
  );
}

export function readingTime(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Same language, shared tags, newest first. */
export function related(entry: BlogEntry, entries: BlogEntry[], limit = 3): BlogEntry[] {
  const tags = new Set(entry.data.tags);
  const ordered = byDateDesc(entries);
  return ordered
    .filter((other) => other.id !== entry.id && other.data.lang === entry.data.lang)
    .map((other) => ({
      entry: other,
      score: other.data.tags.filter((tag) => tags.has(tag)).length,
      rank: ordered.indexOf(other),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.rank - b.rank)
    .slice(0, limit)
    .map(({ entry: other }) => other);
}

export function neighbors(entry: BlogEntry, entries: BlogEntry[]): { prev?: BlogEntry; next?: BlogEntry } {
  const ordered = byDateDesc(entries.filter((other) => other.data.lang === entry.data.lang));
  const index = ordered.findIndex((other) => other.id === entry.id);
  return { prev: ordered[index + 1], next: ordered[index - 1] };
}

export const absoluteUrl = (domain: string, path: string): string => `${domain}${path}`;

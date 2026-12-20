import {
  published, slugOf, pairOf, related, neighbors,
  type Lang, type BlogEntry, type CaseEntry, type PageEntry,
} from './content';

/** Static paths for article routes. Language is selected by the route file. */
export async function articlePaths(lang: Lang) {
  const all = await published('blog');
  const posts = all.filter((entry) => entry.data.lang === lang);
  return posts.map((entry) => ({
    params: { slug: slugOf(entry) },
    props: {
      entry,
      pair: pairOf(entry, all),
      relatedPosts: related(entry, posts),
      ...neighbors(entry, posts),
    },
  }));
}

export async function casePaths(lang: Lang) {
  const all = await published('cases');
  return all
    .filter((entry) => entry.data.lang === lang)
    .map((entry) => ({
      params: { slug: slugOf(entry) },
      props: { entry, pair: pairOf(entry, all) },
    }));
}

/** Catch-all page routes. The home pair is served by index.astro instead. */
export async function pagePaths() {
  const all = await published('pages');
  return all
    .filter((entry) => !['inicio', 'home'].includes(slugOf(entry)))
    .map((entry) => ({
      params: { slug: entry.data.lang === 'es' ? slugOf(entry) : `en/${slugOf(entry)}` },
      props: { entry, pair: pairOf(entry, all) },
    }));
}

export async function homePage(lang: Lang): Promise<PageEntry> {
  const pages = await published('pages', lang);
  const home = pages.find((entry) => ['inicio', 'home'].includes(slugOf(entry)));
  if (!home) throw new Error(`Missing home page for ${lang}: expected content/pages/${lang === 'es' ? 'es/inicio' : 'en/home'}.md`);
  return home;
}

export type ArticleProps = { entry: BlogEntry; pair?: BlogEntry; relatedPosts: BlogEntry[]; next?: BlogEntry; prev?: BlogEntry };
export type EntryProps<T> = { entry: T; pair?: T };
export type CaseProps = EntryProps<CaseEntry>;
export type PageProps = EntryProps<PageEntry>;

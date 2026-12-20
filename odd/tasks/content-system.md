# Content-first portfolio system

Astro + Markdown collections, an interchangeable theme, generated derivatives, and a GitHub Actions pipeline. Replaces the two hand-copied HTML generations with one source of truth per concern.

## Specs

S1. «Cambiar el diseño debe ser una nimiedad» — theme lives in `src/styles/tokens.css` + `src/layouts/` + `src/components/`; content carries no HTML and no design classes; swapping design touches zero content files.

S2. «Agregar informacion debe ser algo super sencillo» — site data (nav, profile, contact, UI strings, domain) in `src/data/site.json`; cases and pages are Markdown with frontmatter; nav, cards and metadata derive from data.

S3. «Enfoque para derivar a un blog» — blog is a collection, not a special section: home, `/blog/`, tags, related posts, prev/next, and feeds all read the same collection.

S4. «agregar entradas debe ser a lo mucho un md» — one Markdown file per language per post; no HTML, no index list, no feed, no sitemap, no OG editing. `tools/new-post.mjs` scaffolds the ES/EN pair.

S5. Decisions: generator = Astro; canonical domain = `guajilodev.com`; i18n = mandatory ES/EN pair (`translationKey`, `requirePair: true`); pipeline = GitHub Actions builds and validates, deploy to own server by SSH/rsync with GitHub Secrets; package manager = pnpm 11.22.0, never npm.

S6. «Hay que agregar una pipeline, tengo mi propio servidor» / «se supone que deberia ser desde github» — `.github/workflows/deploy.yml` runs on push to main, `npm ci`, `npm run check`, `npm run build`, then rsync `dist/` using `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_SSH_KEY` secrets. Build/check failure leaves the server untouched.

S8. «el gestor de paquetes debe ser pnpm nunca npm con seguridad habilitada» — no `package-lock.json`, no `npm ci`/`npm run` in scripts, workflows or docs. Security explicitly enabled in `pnpm-workspace.yaml`: `minimumReleaseAge`, `blockExoticSubdeps`, `strictDepBuilds`, `trustPolicy: no-downgrade`, `verifyDepsBeforeRun`, explicit `allowBuilds`; CI uses `--frozen-lockfile` and `pnpm audit`.

S7. Derivatives are generated, never hand-edited: `sitemap.xml`, `feed.xml`, `en/feed.xml`, `_redirects`, `_headers`, canonical/hreflang/OG/JSON-LD, TOC, reading time, related posts, index cards. `dist/` is not committed.

## Tasks

T1 (S1,S2,S4,S5,S8; inline; commit 1) — Astro skeleton on pnpm: `package.json` (`packageManager`), `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `astro.config.mjs`, `tsconfig.json`, `src/content.config.ts` schemas, `src/data/site.json`, `src/lib/content.ts` helpers. Prove `pnpm run build` and `pnpm run check`.
T2 (S1,S2; inline; commit 1) — Theme: `src/styles/tokens.css`, `src/styles/base.css`, `src/layouts/*`, `src/components/*`; semantic CSS only, no per-page classes.
T3 (S2,S3,S4,S7; inline; commit 2) — Routes ES/EN and derivative endpoints: pages, cases, blog list/article, feeds, sitemap, redirects, headers; head metadata generated once in Base layout.
T4 (S4,S5,S6,S8; inline; commit 2) — DX and pipeline: `tools/new-post.mjs`, `tools/check-content.mjs`, `.github/workflows/deploy.yml` (pnpm/action-setup, `pnpm install --frozen-lockfile`, `pnpm audit`, `pnpm run check`, `pnpm run build`, SSH deploy), README with "change the design" and "add a post" recipes.
T5 (S2,S4; pending; commit 3) — Migrate the 36 existing HTML pages into Markdown collections (blog, cases, pages), keeping ES/EN pairs; retire the legacy stack.
T6 (S1-S7; pending; commit 3) — End-to-end verification: add one `.md`, observe it appear in index, feeds and sitemap; build, check links and pairs, read the diff.

## Log

L1. «este es mi portafolio. Hagamos los ajustes necesarios para poder hacer algo facil de mantener, en que sentido:
Cambiar el diseño debe ser una nimiedad
Agregar informacion debe ser algo super sencillo
Enfoque para derivar a un blog
agregar entradas debe ser a lo mucho un md
veamos lo que tenemos y diseñemos un sistema de desarrollo capaz de conseguir esto.»

L2. Exploration evidence: two live HTML generations (9 flat `.html` with `styles.css`/`script.js` COPY dictionary; 27 directory pages with `assets/css/*` and `assets/js/main.js`); header/footer/head copied into 36 pages; `_redirects:2-14` 301s directory URLs back to flat files and `/en/*` to home; domain split `.com` vs `.pages.dev`; `sitemap.xml` only has legacy URLs; Cloudflare Pages deploy with no build command; no package manifest, no CI.

L3. Human decisions (questionnaire): «Astro (recomendado)», «Hay que agregar una pipeline, tengo mi propio servidor», «guajilodev.com», «Par ES/EN obligatorio». Follow-up: «explica esto, no entendi, se supone que deberia ser desde github» and «Conviene mas en el server o en el mismo github?+». Architect recommendation accepted: build on GitHub Actions runner, server only receives `dist/` over SSH.

L5. Requirement change from the human: «el gestor de paquetes debe ser pnpm nunca npm con seguridad habilitada». Reopens T1 and T4: remove `package-lock.json` and npm-generated `node_modules`, regenerate the lockfile with pnpm, pin `packageManager`, move every script/workflow/doc to pnpm, and enable supply-chain security explicitly in `pnpm-workspace.yaml`.

L4. Architect tension recorded: mandatory ES/EN pair means publishing one entry takes 2 `.md` (one per language), not 1, but zero other files. `requirePair` is a single config knob if the human later wants the literal one-file rule.

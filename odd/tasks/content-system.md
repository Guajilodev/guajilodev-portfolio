# Content-first portfolio system

Astro + Markdown collections, an interchangeable theme, generated derivatives, and a GitHub Actions pipeline. Replaces the two hand-copied HTML generations with one source of truth per concern.

## Specs

S1. «Cambiar el diseño debe ser una nimiedad» — theme lives in `src/styles/tokens.css` + `src/layouts/` + `src/components/`; content carries no HTML and no design classes; swapping design touches zero content files.

S2. «Agregar informacion debe ser algo super sencillo» — site data (domain, author, language config, nav, UI strings, legacy redirects) in `src/data/site.json`; cases and pages are Markdown with frontmatter; nav, cards and metadata derive from data. Full page bodies are migration work (T5).

S3. «Enfoque para derivar a un blog» — blog is a collection, not a special section: home, `/blog/`, tags, related posts, prev/next, and feeds all read the same collection.

S4. «agregar entradas debe ser a lo mucho un md» — one Markdown file per language per post; no HTML, no index list, no feed, no sitemap, no OG editing. `tools/new-post.mjs` scaffolds the ES/EN pair.

S5. Decisions: generator = Astro; canonical domain = `guajilodev.com`; i18n = mandatory ES/EN pair (`translationKey`, `requirePair: true`); pipeline = GitHub Actions builds and validates, deploy to own server by SSH/rsync with GitHub Secrets; package manager = pnpm 11.22.0, never npm.

S6. «Hay que agregar una pipeline, tengo mi propio servidor» / «se supone que deberia ser desde github» — `.github/workflows/deploy.yml` runs on push to main: `pnpm install --frozen-lockfile`, `pnpm audit`, `pnpm run check`, `pnpm run build`, `pnpm run check:links`, then rsync `dist/` using `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_HOST_KEY`, `DEPLOY_SSH_KEY` secrets. Build/check failure leaves the server untouched.

S8. «el gestor de paquetes debe ser pnpm nunca npm con seguridad habilitada» — no `package-lock.json`, no `npm ci`/`npm run` in scripts, workflows or docs. Security explicitly enabled in `pnpm-workspace.yaml`: `minimumReleaseAge`, `blockExoticSubdeps`, `strictDepBuilds`, `trustPolicy: no-downgrade`, `verifyDepsBeforeRun`, explicit `allowBuilds`; CI uses `--frozen-lockfile` and `pnpm audit`.

S7. Content-derived artifacts are generated, never hand-edited: `sitemap.xml`, `feed.xml`, `en/feed.xml`, `robots.txt`, `_redirects`, canonical/hreflang/OG/JSON-LD, TOC, reading time, related posts, index cards. `public/_headers` is static platform config, not a content derivative. `dist/` is not committed.

## Tasks

T1 (S1,S2,S4,S5,S8; inline; DONE; commit 55328fe) — Astro skeleton on pnpm: `package.json` (`packageManager`), `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `astro.config.mjs`, `tsconfig.json`, `src/content.config.ts` schemas, `src/data/site.json`, `src/lib/content.ts` helpers.
T2 (S1,S2; inline; DONE; commit 55328fe) — Theme: `src/styles/tokens.css`, `src/styles/theme.css`, `src/layouts/*`, `src/components/*`; semantic CSS only, no per-page classes. Verified by 27-page build.
T3 (S2,S3,S4,S7; inline; DONE; commit 842aeed) — Routes ES/EN and derivative endpoints: pages, cases, blog list/article, feeds, sitemap, robots, redirects, headers; head metadata generated once in Base layout.
T4 (S4,S5,S6,S8; inline; DONE; commit 269ebef) — DX and pipeline: `tools/new-post.mjs`, `tools/check-content.mjs`, `tools/check-links.mjs`, `.github/workflows/deploy.yml` (pnpm/action-setup, frozen lockfile, audit, check, build, SSH deploy), README recipes, scoped `make-og.py`.
T5 (S2,S4; non-destructive half DONE; commit 77f3cca) — Migrate the real bodies of the legacy HTML pages into Markdown collections: 19 files, 517 insertions, frontmatter byte-identical, links to generated routes only. Split by L9: retiring the legacy stack stays blocked by the explicit human decision «Todavía no» and is a separate destructive step; the workflow and server connection are out of scope until local work closes.
T6 (S1-S8; DONE; evidence in L6) — End-to-end verification: added one `.md` pair, observed index, feeds and sitemap; RED/GREEN for the pair rule; build, link and pair checks, read the diff.

## Log

L1. «este es mi portafolio. Hagamos los ajustes necesarios para poder hacer algo facil de mantener, en que sentido:
Cambiar el diseño debe ser una nimiedad
Agregar informacion debe ser algo super sencillo
Enfoque para derivar a un blog
agregar entradas debe ser a lo mucho un md
veamos lo que tenemos y diseñemos un sistema de desarrollo capaz de conseguir esto.»

L2. Exploration evidence: two live HTML generations (9 flat `.html` with `styles.css`/`script.js` COPY dictionary; 27 directory pages with `assets/css/*` and `assets/js/main.js`); header/footer/head copied into 36 pages; `_redirects:2-14` 301s directory URLs back to flat files and `/en/*` to home; domain split `.com` vs `.pages.dev`; `sitemap.xml` only has legacy URLs; Cloudflare Pages deploy with no build command; no package manifest, no CI.

L3. Human decisions (questionnaire): «Astro (recomendado)», «Hay que agregar una pipeline, tengo mi propio servidor», «guajilodev.com», «Par ES/EN obligatorio». Follow-up: «explica esto, no entendi, se supone que deberia ser desde github» and «Conviene mas en el server o en el mismo github?+». Architect recommendation accepted: build on GitHub Actions runner, server only receives `dist/` over SSH.

L6. Verification evidence: `pnpm install --frozen-lockfile` exit 0; `pnpm audit --audit-level high` exit 0 (3 moderate); `pnpm run check` exit 0 (22 markdown files, pairs required); `pnpm run build` exit 0 (27 pages); `pnpm run check:links` exit 0 (no broken internal links). End-to-end publish test: `pnpm new:post "Prueba de publicacion" "Publishing test"` created 2 drafts; check passed with drafts; publishing only ES produced RED (exit 1, "its pair ... is still a draft"); publishing EN produced GREEN; build generated both article pages, home card, blog index card, `feed.xml`, `en/feed.xml`, `sitemap.xml` and paired hreflang; test files removed and clean build/checks restored.

Commit slice boundary on `feat/content-system`: 2081 authored changed lines in 4 commits since `origin/main` (lockfiles excluded), past the ~400-line review slice; delivery shape (single PR or chained PRs) is a human publishing decision. Commits: 55328fe skeleton/theme, 842aeed content/routes/derivatives, 269ebef pipeline/DX/docs, ce8a06e unused legacy CSS/JS trimmed from public/.

L8. Native review chain continuation: fix slice 0b250a8 produced CRITICAL `R3-s1-validator-false-positive` (review-reliability), correction plan accepted with `correction_lines: 12`, and bounded correction committed as e4d4adc (`fix(check): avoid false positives from Markdown in S1 validator`). Targeted validator rejected the correction: original criteria `passed: false` (no externally observable assertion for non-presentation Markdown; `~~~` fenced code still reachable by the `class\s*=` arm), correction regression `passed: true`, `follow_ups: []`. STATUS returned `state: escalated`, `action: stop`, `reason_code: native_stop_required`, `horizon: terminal`; no automatic retry, no acknowledgement, no delivery. Branch `feat/content-system` fast-forwarded to e4d4adc. Next step is a maintainer decision: inspect authority/lineage (repair preflight) or disable RDD for the clone. T5 remains blocked by explicit human decision «Todavía no».

L7. Independent verifier (gentle-ai-verify, Risk: item 5) returned S1-S8 PASS with three minor advisories: hardcoded blog CTA strings, hand-maintained `_headers`, and missing profile/contact fields in site.json. Native review chain (human chose «Dividir en slices encadenados», and «Todavía no» for T5): slice 269ebef approved+acknowledged (review-risk); slice 842aeed approved+acknowledged (review-reliability, 5 advisory findings); slice ce8a06e approved+acknowledged (review-risk); slice bfd6cbb START closed at low tier with no lenses; slices 55328fe and the accumulated branch were blocked by `lens_context_budget_exceeded` with no authority created (splitting 55328fe would require rewriting history and separate authorization). Fixes applied after the chain: empty-feed crash, sitemap URL escaping, blog CTA moved to site.json, S1/S8 invariants pinned in tools/check-content.mjs, and S2/S6/S7 wording aligned with the implementation.

L5. Requirement change from the human: «el gestor de paquetes debe ser pnpm nunca npm con seguridad habilitada». Reopens T1 and T4: remove `package-lock.json` and npm-generated `node_modules`, regenerate the lockfile with pnpm, pin `packageManager`, move every script/workflow/doc to pnpm, and enable supply-chain security explicitly in `pnpm-workspace.yaml`.

L4. Architect tension recorded: mandatory ES/EN pair means publishing one entry takes 2 `.md` (one per language), not 1, but zero other files. `requirePair` is a single config knob if the human later wants the literal one-file rule.

L10. Local adjustment evidence (L9): `tools/check-content.mjs` reduced from 96 to 50 lines to enforce only the ES/EN pair rule; RED/GREEN observed in an isolated `mktemp -d` scratch copy (published entry with a draft pair → exit 1 with the exact message; restored → exit 0; fenced HTML with `class=` no longer produces the L8 false positive). Two disjoint gentle-ai-worker units migrated ES (11 files, 210 insertions) and EN (8 files, 307 insertions) bodies; both reported `pnpm run check` exit 0 and byte-identical frontmatter. CV added as one content page per language (`content/pages/es/cv.md`, `content/pages/en/cv.md`, `translationKey: cv`) plus nav entries in `src/data/site.json`; the contact page now links `/cv/` instead of the stale PDF. Seam check by the parent: `pnpm run check` exit 0 (24 markdown files, pairs required); `pnpm run build` exit 0 (29 pages: 27 + `/cv/` + `/en/cv/`); `pnpm run check:links` exit 0; both CV routes present in `dist/`, nav links and sitemap entries verified; no `jose-tovar-cv.pdf` reference remains in generated HTML. `gentle_review assess` (RDD on) returned risk medium, nativeRisk unassessable because native assess requires an explicit declaration of untracked files (`CV.md`, `CV-propuesta.md`, `design/`); plan = writer self-verification stands, no independent verifier. No native review lineage was started and no delivery was attempted. Commit slice boundary: 2678 authored changed lines in 10 commits on `feat/content-system` since `origin/main` (lock files excluded); delivery shape remains a human publishing decision.

L9. Requirement/scope change from the human: «entonces cagaste la migracion a astro, la idea de astro supongo es porque es una manera facil de mantener contenido para el blog y que actualizar el cv sea algo sencillito»; then «Pero si nisiquera hemos migrado a astro completamente, aun no hemos conectado al server.. .Primerop en local hay que terminar de ajustar». Decisions: «Primero simplificar» (cut checks/workflow/review ceremony before loading content, leave Astro bare and content-first); «Conservar el par» ES/EN; «No, dejarla activa» for RDD; no deploy/server work until the local migration is finished. `CV.md` stays frozen, `CV-propuesta.md` is the working CV from the previous session. Evidence: 22 `.md` are seed stubs, no CV link exists anywhere in `dist/`, and several legacy HTML articles are themselves placeholders («En preparación»), so T5 migrates only real content. The workflow and its five steps are left untouched for now; the local simplification is limited to `tools/`.

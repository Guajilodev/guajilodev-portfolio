# guajilodev

Portafolio y blog de José Tovar, en español (`/`) y en inglés (`/en/`). Sitio estático generado con Astro a partir de Markdown. Gestor de paquetes: **pnpm** (nunca npm).

## Cómo está armado

Tres capas con una sola fuente de verdad cada una:

| Capa | Dónde | Regla |
| --- | --- | --- |
| Contenido | `content/{blog,cases,pages}/{es,en}/*.md`, `src/data/site.json` | Sin HTML ni clases de diseño. Un archivo Markdown por idioma. |
| Diseño | `src/styles/tokens.css`, `src/styles/theme.css`, `src/layouts/`, `src/components/` | No conoce el contenido. Acá se cambia el diseño. |
| Derivados | `dist/` | HTML, feeds, sitemap, redirects, canonical, hreflang, OG, JSON-LD, TOC y relacionados. Nunca se editan a mano. |

`src/content.config.ts` valida el frontmatter; `src/lib/` resuelve slugs, pares de idioma, lectura y relacionados; `.github/workflows/deploy.yml` construye y publica.

## Requisitos y comandos

Node `>=22.23.4` y pnpm `11.22.0` (lo fija `packageManager`, Corepack lo respeta).

```sh
pnpm install --frozen-lockfile
pnpm dev                       # servidor local
pnpm run check                 # solo el par ES/EN; el frontmatter lo valida Astro al construir
node tools/check-content.test.mjs  # regresión del validador de pares, en estado aislado
pnpm run build                 # genera dist/
pnpm run check:links           # links internos del sitio generado
pnpm run audit                 # pnpm audit --audit-level high
```

## Cambiar el diseño

1. Colores, tipografía, espaciado y escalas: `src/styles/tokens.css`.
2. Estructura y estilos semánticos: `src/styles/theme.css`, `src/layouts/` y `src/components/`.

No se toca ningún archivo de `content/` ni `src/data/`. El CSS apunta a elementos y a clases de los componentes; el Markdown solo produce HTML semántico.

## Agregar información

- Nav, idioma, dominio, autor, textos de UI y redirects legacy: `src/data/site.json`.
- Página: `content/pages/<idioma>/<slug>.md` y su par en el otro idioma con el mismo `translationKey`.
- Caso: `content/cases/<idioma>/<slug>.md` (`year`, `tech`, `cover`).
- CV: `content/pages/es/cv.md` y su par `content/pages/en/cv.md`. Actualizar el CV es editar esos dos Markdown: el build regenera `/cv/`, `/en/cv/`, canonical, hreflang, OG y sitemap. `CV.md` y `CV-propuesta.md` son documentos de trabajo externos al sitio y no se tocan.

El nombre del archivo es el slug. Nav, tarjetas, índices, sitemap y metadatos se derivan solos. El PDF en `public/assets/cv/` **no** se genera desde el Markdown ni está enlazado desde el sitio: regenerarlo sigue pendiente; la página de contacto apunta a `/cv/`.

## Agregar una entrada al blog

```sh
pnpm new:post "Título en español" "Title in English"
```

Eso crea dos Markdown en borrador con el mismo `translationKey`. Para publicar: escribís el cuerpo, ponés `draft: false` en ambos y pusheás. **No se edita ningún otro archivo.** El build genera la tarjeta en el home y en `/blog/`, la página del artículo, TOC, tiempo de lectura, relacionados por tag, artículo siguiente, `feed.xml`, `en/feed.xml`, `sitemap.xml`, canonical/hreflang, OG y JSON-LD.

Los pares ES/EN son obligatorios (`requirePair` en `src/data/site.json`); `pnpm run check` falla si una entrada publicada no tiene su par publicado. Los borradores (`draft: true`) pueden estar solos.

## Seguridad de dependencias

`pnpm-workspace.yaml` habilita explícitamente: `minimumReleaseAge: 1440`, `blockExoticSubdeps`, `strictDepBuilds`, `trustPolicy: no-downgrade`, `verifyDepsBeforeRun` y una lista cerrada de `allowBuilds`. El lockfile `pnpm-lock.yaml` va commiteado y el CI instala con `--frozen-lockfile` y corre `pnpm audit --audit-level high`. No hay `package-lock.json` (está en `.gitignore`).

## Pipeline y deploy

En cada push a `main`, GitHub Actions corre install → audit → check → build → check-links y, **solo si todo pasó**, copia `dist/` al servidor con `rsync` por SSH. Un check fallido deja el servidor intacto. El servidor solo sirve archivos: no necesita Node ni acceso al repo.

Secretos en `Settings → Secrets and variables → Actions`: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH` (document root), `DEPLOY_HOST_KEY` (clave pública del host para `known_hosts`) y `DEPLOY_SSH_KEY` (clave privada de deploy). El `rsync` no usa `--delete`: nunca borra archivos del servidor.

Los 301 de las URLs viejas a las nuevas se generan en `dist/_redirects` desde `legacyRedirects` en `src/data/site.json`; es un archivo de Cloudflare Pages. En el servidor propio hay que configurar esas mismas redirecciones en el nginx/Apache correspondiente. `public/_headers` cumple el mismo rol para cabeceras y CSP.

## Tarjetas sociales

`python3 tools/make-og.py` (después de `pnpm run build`) regenera las imágenes OG desde el `og:title` de las páginas de `dist/`. Necesita `fonttools`, `brotli` y `Pillow`. Solo escribe bajo `public/assets/img/og/` y su copia en `dist/`; las páginas sin tarjeta propia usan la OG genérica del idioma, así que una entrada nueva nunca rompe la imagen social.

## Estado de la migración

**Fase actual: ajuste local.** El sistema nuevo está en `src/`, `content/` y `public/`; el CV ya es una página de contenido (`/cv/` y `/en/cv/`) y los cuerpos reales de los 24 Markdown del sitio se migraron desde los HTML viejos (T5, mitad no destructiva, en `odd/tasks/content-system.md`). Los HTML planos de la generación anterior siguen en el repo: su retiro es destructivo y espera una decisión explícita, no se hizo. Varios artículos legacy eran placeholders «En preparación»; se conservó el texto real que había y no se inventó contenido.

El workflow de deploy existe pero **el servidor todavía no está conectado**: no hay secretos configurados ni `rsync` ejecutado. Ese frente queda para después de cerrar la migración en local. `odd/` no se despliega.

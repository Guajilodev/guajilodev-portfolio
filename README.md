# guajilodev

Portfolio and blog for José Tovar: https://guajilodev.pages.dev

Static HTML, CSS and JavaScript. No build step, no bundler, no dependencies.
Fonts are self-hosted, so the site makes no third-party requests.

## Pages

- `index.html`, `casos.html`, `ia.html`, `sobre-mi.html`, `contacto.html`
- `blog.html` and the three article pages (`blog-owasp.html`, `blog-cuando-no-ia.html`, `blog-auditar-ia.html`)
- `404.html`

Each page has a Spanish URL (`/casos`) and an English one (`/en/casos`), linked
by `hreflang`. The English tree is generated from the Spanish pages and the
`en` dictionary in `script.js`:

```sh
npm install      # jsdom, dev-only
npm run build:en
```

## Assets and config

- `assets/` images and self-hosted fonts; `fonts.css`, `styles.css`, `pages.css`, `script.js`
- `_headers` security headers and CSP, `_redirects` 301s from the previous URL scheme
- `robots.txt`, `sitemap.xml`
- `tools/make-og.py` generates the social preview images

## Local preview

```sh
python3 -m http.server 8000
```

## Deploy

Cloudflare Pages: framework preset None, build command empty, output directory `/`.

#!/usr/bin/env node
/**
 * Generates the English tree (/en/*.html) from the Spanish pages.
 *
 * The Spanish HTML is the source of truth; the English copy comes from the
 * `en` dictionary in script.js. Run after changing Spanish copy:
 *
 *     npm i jsdom && node tools/build-en.mjs
 *
 * Output is committed, so the site still ships as plain static HTML.
 */
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(import.meta.dirname, '..');
const BASE = 'https://guajilodev.pages.dev';

const SLUGS = {
  'index.html': '/',
  'casos.html': '/casos',
  'ia.html': '/ia',
  'sobre-mi.html': '/sobre-mi',
  'contacto.html': '/contacto',
  'blog.html': '/blog',
  'blog-owasp.html': '/blog-owasp',
  'blog-cuando-no-ia.html': '/blog-cuando-no-ia',
  'blog-auditar-ia.html': '/blog-auditar-ia',
  '404.html': '/404',
};

const ARIA_EN = {
  'Volver arriba': 'Back to top',
  'Navegación principal': 'Main navigation',
  'Inicio de Guajilodev': 'Guajilodev home',
  'Idioma': 'Language',
  'Enlaces de contacto': 'Contact links',
  'Siguiente caso': 'Next case',
  'Cerrar visor': 'Close viewer',
  'Caso anterior': 'Previous case',
  'Ver caso: Control de horas extras': 'View case: Overtime Tracking System',
  'Ver caso: Compras, licitaciones y subastas': 'View case: Procurement, Tenders & Auctions',
  'Ver caso: Canal B2B de telecomunicaciones': 'View case: B2B Telecom Channel',
  'Temas del blog': 'Blog topics',
  'Red animada de nodos digitales conectados': 'Animated network of connected digital nodes',
};

// --- pull the dictionaries out of script.js -------------------------------
const scriptSrc = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');

function extractLiteral(name) {
  const start = scriptSrc.indexOf(`const ${name} = `);
  if (start === -1) throw new Error(`cannot find const ${name}`);
  const from = scriptSrc.indexOf('{', start);
  let depth = 0;
  for (let i = from; i < scriptSrc.length; i++) {
    if (scriptSrc[i] === '{') depth++;
    else if (scriptSrc[i] === '}') {
      depth--;
      if (depth === 0) {
        const literal = scriptSrc.slice(from, i + 1);
        return new Function(`return (${literal});`)();
      }
    }
  }
  throw new Error(`unbalanced literal for ${name}`);
}

const COPY = extractLiteral('COPY');
const PAGE_META = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'page-meta.json'), 'utf8'));
if (!COPY.en || !PAGE_META.en) throw new Error('missing English dictionaries');

// --- transform -------------------------------------------------------------
const missing = new Set();
const outDir = path.join(ROOT, 'en');
fs.mkdirSync(outDir, { recursive: true });

for (const [page, slug] of Object.entries(SLUGS)) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  // page language + metadata
  doc.documentElement.setAttribute('lang', 'en');
  const meta = PAGE_META.en[slug];
  if (!meta) throw new Error(`no English metadata for ${slug}`);
  doc.title = meta.title;
  const setContent = (sel, v) => {
    const el = doc.querySelector(sel);
    if (el) el.setAttribute('content', v);
  };
  setContent('meta[name="description"]', meta.desc);
  setContent('meta[property="og:title"]', meta.title);
  setContent('meta[property="og:description"]', meta.desc);
  setContent('meta[name="twitter:title"]', meta.title);
  setContent('meta[name="twitter:description"]', meta.desc);
  setContent('meta[property="og:locale"]', 'en_US');
  setContent('meta[property="og:locale:alternate"]', 'es_ES');
  const enUrl = BASE + '/en' + (slug === '/' ? '/' : slug);
  setContent('meta[property="og:url"]', enUrl);
  const canonical = doc.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', enUrl);

  // copy from the dictionary
  doc.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (k in COPY.en) el.textContent = COPY.en[k];
    else missing.add(k);
  });
  doc.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const k = el.dataset.i18nHtml;
    if (k in COPY.en) el.innerHTML = COPY.en[k];
    else missing.add(k);
  });
  doc.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const k = el.dataset.i18nAlt;
    if (k in COPY.en) el.setAttribute('alt', COPY.en[k]);
    else missing.add(k);
  });

  // the English page is static: drop the translation hooks
  doc.querySelectorAll('[data-i18n], [data-i18n-html], [data-i18n-alt]').forEach((el) => {
    el.removeAttribute('data-i18n');
    el.removeAttribute('data-i18n-html');
    el.removeAttribute('data-i18n-alt');
  });

  // aria-labels
  doc.querySelectorAll('[aria-label]').forEach((el) => {
    const v = el.getAttribute('aria-label');
    if (ARIA_EN[v]) el.setAttribute('aria-label', ARIA_EN[v]);
  });

  // links and assets: absolute, and internal pages stay inside /en/
  const PAGE_LINK = {
    'index.html': '/en/', 'casos.html': '/en/casos', 'ia.html': '/en/ia',
    'sobre-mi.html': '/en/sobre-mi', 'contacto.html': '/en/contacto',
    'blog.html': '/en/blog', 'blog-owasp.html': '/en/blog-owasp',
    'blog-cuando-no-ia.html': '/en/blog-cuando-no-ia',
    'blog-auditar-ia.html': '/en/blog-auditar-ia', '404.html': '/en/404',
  };
  doc.querySelectorAll('a[href], link[href], script[src], img[src], source[src]').forEach((el) => {
    for (const attr of ['href', 'src']) {
      const v = el.getAttribute(attr);
      if (!v) continue;
      if (PAGE_LINK[v]) { el.setAttribute(attr, PAGE_LINK[v]); continue; }
      if (v.startsWith('assets/')) { el.setAttribute(attr, '/' + v); continue; }
      if (v === 'styles.css' || v === 'pages.css' || v === 'fonts.css' || v === 'script.js') {
        el.setAttribute(attr, '/' + v);
      }
    }
  });

  // language switcher: the EN link is the active one here
  const toggle = doc.querySelectorAll('a.auth-btn');
  toggle.forEach((a) => {
    const isEnLink = (a.getAttribute('href') || '').startsWith('/en/');
    a.classList.toggle('is-active', isEnLink);
    if (isEnLink) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });

  const dest = slug === '/' ? path.join(outDir, 'index.html') : path.join(outDir, `${slug.slice(1)}.html`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, dom.serialize());
  console.log(`en${slug}.html`);
}

if (missing.size) {
  console.error(`\nmissing English keys: ${[...missing].join(', ')}`);
  process.exitCode = 1;
}

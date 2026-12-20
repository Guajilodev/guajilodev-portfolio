#!/usr/bin/env node
// Validates content invariants before the build. Frontmatter schemas are enforced by Astro.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const site = JSON.parse(readFileSync(join(root, 'src/data/site.json'), 'utf8'));
const kinds = ['blog', 'cases', 'pages'];
const errors = [];

function frontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!match) return null;
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!field) continue;
    const [, key, raw] = field;
    const value = raw.trim();
    if (value.startsWith('[') && value.endsWith(']')) {
      data[key] = value.slice(1, -1).split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    } else if (value === 'true' || value === 'false') {
      data[key] = value === 'true';
    } else {
      data[key] = value.replace(/^["']|["']$/g, '');
    }
  }
  return data;
}

const entries = [];
for (const kind of kinds) {
  for (const lang of ['es', 'en']) {
    const dir = join(root, 'content', kind, lang);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => extname(f) === '.md')) {
      const slug = basename(file, '.md');
      const data = frontmatter(readFileSync(join(dir, file), 'utf8'));
      if (!data) { errors.push(`${kind}/${lang}/${file}: missing frontmatter`); continue; }
      for (const key of ['title', 'description', 'lang', 'translationKey']) {
        if (!data[key]) errors.push(`${kind}/${lang}/${file}: missing ${key}`);
      }
      if (kind === 'blog' && !data.date) errors.push(`${kind}/${lang}/${file}: missing date`);
      if (kind === 'cases' && !data.year) errors.push(`${kind}/${lang}/${file}: missing year`);
      if (data.lang !== lang) errors.push(`${kind}/${lang}/${file}: lang ${data.lang} does not match folder`);
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.push(`${kind}/${lang}/${file}: slug must be kebab-case`);
      entries.push({ kind, lang, slug, data, file: `${kind}/${lang}/${file}` });
    }
  }
}

const seen = new Set();
for (const entry of entries) {
  const key = `${entry.kind}:${entry.lang}:${entry.slug}`;
  if (seen.has(key)) errors.push(`${entry.file}: duplicate slug`);
  seen.add(key);
}

if (site.requirePair) {
  for (const entry of entries) {
    if (entry.data.draft !== false) continue; // drafts are allowed to be alone
    const otherLang = entry.lang === 'es' ? 'en' : 'es';
    const pair = entries.find(
      (candidate) =>
        candidate.kind === entry.kind &&
        candidate.lang === otherLang &&
        candidate.data.translationKey === entry.data.translationKey,
    );
    if (!pair) {
      errors.push(`${entry.file}: published entry has no ${otherLang} pair for translationKey "${entry.data.translationKey}"`);
    } else if (pair.data.draft !== false) {
      errors.push(`${entry.file}: its pair ${pair.file} is still a draft`);
    }
  }
}

// S1: content is data, never presentation.
for (const entry of entries) {
  const text = readFileSync(join(root, 'content', entry.kind, entry.lang, `${entry.slug}.md`), 'utf8');
  const block = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(text);
  const body = (block ? text.slice(block[0].length) : text)
    .replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').replace(/<https?:\/\/[^>]+>/g, '');
  if (/<\/?(?:a|div|span|p|h[1-6]|img|ul|ol|li|table|pre|code|figure|section|article|nav|header|footer|aside|blockquote|script|style|link|meta|iframe|br|hr|button)\b[^>]*>|class\s*=/.test(body)) {
    errors.push(`${entry.file}: content must not contain HTML or design classes`);
  }
}

// S8: pnpm only, never npm.
for (const path of ['package.json', 'README.md', '.github/workflows/deploy.yml']) {
  const text = readFileSync(join(root, path), 'utf8');
  if (/\bnpm (ci|install|run)\b/.test(text)) errors.push(`${path}: npm command found; pnpm only`);
}

if (errors.length) {
  console.error(`content check failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`content check ok: ${entries.length} markdown files, pairs ${site.requirePair ? 'required' : 'optional'}`);

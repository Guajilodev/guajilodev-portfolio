#!/usr/bin/env node
// Enforces the one invariant Astro cannot: a published entry needs a published ES/EN pair.
// Frontmatter schemas are Astro's job (src/content.config.ts).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const site = JSON.parse(readFileSync(join(root, 'src/data/site.json'), 'utf8'));
const entries = [];

for (const kind of ['blog', 'cases', 'pages']) {
  for (const lang of ['es', 'en']) {
    const dir = join(root, 'content', kind, lang);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => extname(f) === '.md')) {
      const text = readFileSync(join(dir, file), 'utf8');
      const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? '';
      const field = (name) => new RegExp(`^${name}:\\s*(.+)$`, 'm')
        .exec(block)?.[1].trim().replace(/^["']|["']$/g, '');
      entries.push({
        kind,
        lang,
        file: `${kind}/${lang}/${file}`,
        key: field('translationKey'),
        draft: field('draft') !== 'false',
      });
    }
  }
}

const errors = [];
if (site.requirePair) {
  for (const entry of entries) {
    if (entry.draft) continue; // drafts are allowed to be alone
    const otherLang = entry.lang === 'es' ? 'en' : 'es';
    const pair = entries.find(
      (candidate) => candidate.kind === entry.kind
        && candidate.lang === otherLang
        && candidate.key === entry.key,
    );
    if (!pair) {
      errors.push(`${entry.file}: published entry has no ${otherLang} pair for translationKey "${entry.key}"`);
    } else if (pair.draft) {
      errors.push(`${entry.file}: its pair ${pair.file} is still a draft`);
    }
  }
}

if (errors.length) {
  console.error(`content check failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`content check ok: ${entries.length} markdown files, pairs ${site.requirePair ? 'required' : 'optional'}`);

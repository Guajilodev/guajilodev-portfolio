#!/usr/bin/env node
// Checks internal links in the generated site. Run after `pnpm run build`.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
if (!existsSync(dist)) {
  console.error('check-links: dist/ does not exist, run pnpm run build first');
  process.exit(1);
}

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? htmlFiles(path) : name.endsWith('.html') ? [path] : [];
  });
}

const missing = new Map();
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/href="(\/[^"#?]*)[#?]?[^"]*"/g)) {
    const href = match[1];
    const target = join(dist, href.replace(/^\//, ''));
    if (existsSync(target) && statSync(target).isFile()) continue;
    if (existsSync(join(target, 'index.html'))) continue;
    if (existsSync(`${target}.html`)) continue;
    const list = missing.get(href) ?? new Set();
    list.add(relative(root, file));
    missing.set(href, list);
  }
}

if (missing.size) {
  console.error(`check-links failed (${missing.size} broken links):`);
  for (const [href, sources] of missing) console.error(`- ${href} (from ${[...sources].join(', ')})`);
  process.exit(1);
}
console.log('check-links ok: no broken internal links');

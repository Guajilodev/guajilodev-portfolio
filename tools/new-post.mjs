#!/usr/bin/env node
// Scaffolds the mandatory ES/EN pair. Publishing later means editing only these two .md files.
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const [titleEs, titleEn] = process.argv.slice(2);
if (!titleEs || !titleEn) {
  console.error('usage: pnpm new:post "<título en español>" "<title in English>"');
  process.exit(1);
}

const slugify = (text) => text
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const slugEs = slugify(titleEs);
const slugEn = slugify(titleEn);
if (!slugEs || !slugEn || slugEs === slugEn) {
  console.error('new-post: both titles must produce distinct kebab-case slugs');
  process.exit(1);
}
const translationKey = slugEs;
const date = new Date().toISOString().slice(0, 10);
const files = [
  { path: join(root, 'content/blog/es', `${slugEs}.md`), lang: 'es', title: titleEs },
  { path: join(root, 'content/blog/en', `${slugEn}.md`), lang: 'en', title: titleEn },
];
for (const file of files) {
  if (existsSync(file.path)) {
    console.error(`new-post: ${file.path} already exists`);
    process.exit(1);
  }
}
for (const file of files) {
  writeFileSync(file.path, `---
title: ${file.title}
description: "TODO: descripción de 140 a 160 caracteres"
date: ${date}
lang: ${file.lang}
translationKey: ${translationKey}
tags: []
draft: true
---

TODO: cuerpo del artículo.
`, 'utf8');
  console.log(`created ${file.path.replace(root, '')}`);
}
console.log('Publish: write the body and set draft: false in both files, then push.');

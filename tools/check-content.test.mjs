#!/usr/bin/env node
// Regression probes for the pair rule, through the public CLI on isolated state.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const checker = new URL('./check-content.mjs', import.meta.url).pathname;
const root = new URL('..', import.meta.url).pathname;
const scratchChecker = (dir) => join(dir, 'tools', 'check-content.mjs');
const failures = [];

function assert(condition, label) {
  if (!condition) failures.push(label);
}

function run(dir) {
  try {
    const stdout = execFileSync('node', [scratchChecker(dir)], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return { exit: 0, stdout, stderr: '' };
  } catch (error) {
    return { exit: error.status, stdout: error.stdout ?? '', stderr: error.stderr ?? '' };
  }
}

function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'check-content-test-'));
  cpSync(join(root, 'content'), join(dir, 'content'), { recursive: true });
  mkdirSync(join(dir, 'src', 'data'), { recursive: true });
  cpSync(join(root, 'src', 'data', 'site.json'), join(dir, 'src', 'data', 'site.json'));
  mkdirSync(join(dir, 'tools'), { recursive: true });
  cpSync(checker, scratchChecker(dir));
  return dir;
}

function hashState(dir) {
  const hash = createHash('sha256');
  const walk = (path) => {
    for (const name of readdirSync(path).sort()) {
      const file = join(path, name);
      if (statSync(file).isDirectory()) walk(file);
      else { hash.update(file.slice(dir.length)); hash.update(readFileSync(file)); }
    }
  };
  walk(join(dir, 'content'));
  walk(join(dir, 'src'));
  return hash.digest('hex');
}

// GREEN: the published corpus passes with the exact success line.
{
  const dir = setup();
  const result = run(dir);
  assert(result.exit === 0, `GREEN exit: got ${result.exit}, ${result.stderr}`);
  assert(result.stdout === 'content check ok: 24 markdown files, pairs required\n', `GREEN stdout: ${result.stdout}`);
  assert(result.stderr === '', `GREEN stderr: ${result.stderr}`);
  rmSync(dir, { recursive: true, force: true });
}

// RED: a published entry whose pair is a draft fails with the exact message and changes no data.
{
  const dir = setup();
  const file = join(dir, 'content/blog/en/auditing-ai-generated-code.md');
  writeFileSync(file, readFileSync(file, 'utf8').replace('draft: false', 'draft: true'));
  const before = hashState(dir);
  const result = run(dir);
  assert(result.exit === 1, `RED exit: got ${result.exit}`);
  assert(result.stdout === '', `RED stdout: ${result.stdout}`);
  assert(result.stderr === 'content check failed (1):\n- blog/es/auditar-codigo-generado-ia.md: its pair blog/en/auditing-ai-generated-code.md is still a draft\n', `RED stderr: ${result.stderr}`);
  assert(hashState(dir) === before, 'rejected run mutated content or site data');
  rmSync(dir, { recursive: true, force: true });
}

// Regression: frontmatter fields are read from the frontmatter only, never from body examples.
{
  const dir = setup();
  writeFileSync(join(dir, 'content/pages/es/draft-example.md'), `---
title: Draft example
description: A draft that documents frontmatter fields
lang: es
translationKey: draft-example
---

Frontmatter example:

\`\`\`yaml
draft: false
translationKey: something-else
\`\`\`
`);
  const result = run(dir);
  assert(result.exit === 0, `draft with documented fields in its body must pass: got ${result.exit}, ${result.stderr}`);
  assert(result.stdout === 'content check ok: 25 markdown files, pairs required\n', `regression stdout: ${result.stdout}`);
  assert(result.stderr === '', `regression stderr: ${result.stderr}`);
  rmSync(dir, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`check-content.test.mjs failed (${failures.length}):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('check-content.test.mjs: 3 probes passed');

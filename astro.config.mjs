import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import site from './src/data/site.json' with { type: 'json' };

// Platform files are derived from config, never hand-edited in the output.
function platformFiles() {
  return {
    name: 'platform-files',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir);
        const redirects = site.legacyRedirects
          .map(({ from, to, code }) => `${from}\t${to}\t${code}`)
          .join('\n');
        await writeFile(join(out, '_redirects'), `${redirects}\n`, 'utf8');
      },
    },
  };
}

export default defineConfig({
  site: site.domain,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [platformFiles()],
});

// Mounamozhi portal. Static site; the only server bit is the reply inbox (see server/).
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';

// Short links like /k40 live in one plain file the editor can change.
const short = JSON.parse(readFileSync(new URL('./src/data/shortlinks.json', import.meta.url), 'utf8'));

const preview = process.env.MM_PREVIEW === '1';

export default defineConfig({
  site: 'https://mounamozhi.in',
  trailingSlash: 'ignore',
  redirects: preview ? {} : short,
  build: { format: 'directory' },
});

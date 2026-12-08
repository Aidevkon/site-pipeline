import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://site-pipeline.akntinidis.workers.dev', // overwritten per venue by scaffold.mjs
  i18n: {
    defaultLocale: 'el',
    locales: ['el', 'en'],
    routing: { prefixDefaultLocale: false }
  },
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false }
});

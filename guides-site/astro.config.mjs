import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL || 'https://site-pipeline.akntinidis.workers.dev',
  base: '/arkadia',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false }
});

import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.ipaliabytina.gr',
  i18n: {
    defaultLocale: 'el',
    locales: ['el', 'en'],
    routing: { prefixDefaultLocale: false }
  },
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false }
});

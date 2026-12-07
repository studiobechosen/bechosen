import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://bechosen.studio',
  build: { inlineStylesheets: 'auto' },
  compressHTML: true,
});

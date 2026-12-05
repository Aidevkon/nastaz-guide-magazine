import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://nastaz-guide-magazine.akntinidis.workers.dev',
  integrations: [tailwind({ applyBaseStyles: false }), sitemap()],
  output: 'static',
  build: { inlineStylesheets: 'auto' },
});

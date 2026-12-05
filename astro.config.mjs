import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://nastaz-guide-magazine.akntinidis.workers.dev',
  integrations: [
    tailwind({ applyBaseStyles: false }),
    sitemap({
      // Print sheets are noindex utility pages, not indexable content.
      filter: (page) => !page.includes('/print/') && !page.endsWith('/print'),
    }),
  ],
  output: 'static',
  build: { inlineStylesheets: 'auto' },
});

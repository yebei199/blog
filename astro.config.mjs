import { satteri } from '@astrojs/markdown-satteri';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { katexMath } from './src/lib/markdown/katex.ts';

export default defineConfig({
  site:
    process.env.BLOG_SITE ?? 'https://blog.cryptorust.uk/',
  trailingSlash: 'always',
  integrations: [react(), sitemap()],
  markdown: {
    processor: satteri({
      features: { math: true },
      mdastPlugins: [katexMath],
    }),
    shikiConfig: {
      themes: {
        light: 'vitesse-light',
        dark: 'vitesse-dark',
      },
      defaultColor: false,
    },
  },
  vite: { plugins: [tailwindcss()] },
});

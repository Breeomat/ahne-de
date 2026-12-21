import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Eigene Domain: www.ahne.de (GitHub Pages, Custom Domain; DNS bei Ionos, siehe CLAUDE.md)
export default defineConfig({
  site: 'https://www.ahne.de',
  base: '/',
  trailingSlash: 'always',
  // Astro 7 entfernt sonst Leerzeichen zwischen Elementen (Wörter kleben zusammen)
  compressHTML: true,
  // Visitenkarte ist versteckt (5× auf „Marc“) und soll nicht in die Sitemap
  integrations: [sitemap({ filter: (seite) => !/\/(visitenkarte|business-card|spiel|game)\//.test(seite) })],
});

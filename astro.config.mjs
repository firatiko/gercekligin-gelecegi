import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// GitHub Pages için: BASE_PATH=/gercekligin-gelecegi/  SITE_URL=https://firatiko.github.io (deploy.yml bunları otomatik verir)
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  // '_' ile başlayan klasörleri bazı barındırıcılar ayırdığı için derleme dosyaları 'assets/' altında
  build: { assets: 'assets' },
  // github-dark-default: koyu zeminde yorum rengi dahil tüm renkler WCAG AA kontrastını (≥ 4,5) sağlıyor
  markdown: { shikiConfig: { theme: 'github-dark-default' } },
  integrations: [mdx()],
  vite: { build: { chunkSizeWarningLimit: 900 } },
});

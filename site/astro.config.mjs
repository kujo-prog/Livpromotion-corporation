import { defineConfig } from 'astro/config';

// 本番のURL。canonical・OGP・sitemap はここから組み立てる。
export default defineConfig({
  site: 'https://livpromotion.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  compressHTML: true,
});

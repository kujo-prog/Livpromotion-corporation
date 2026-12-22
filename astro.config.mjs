import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 本番URL。プレビュー環境では SITE_URL で上書きできる。
const site = process.env.SITE_URL || 'https://livpromotion.com';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  markdown: { shikiConfig: { theme: 'github-light' } },
});

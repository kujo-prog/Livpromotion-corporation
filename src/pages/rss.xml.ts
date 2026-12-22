import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../consts';
import { getPosts } from '../lib/blog';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${SITE.name} ブログ｜営業研究ノート`,
    description: SITE.description,
    site: context.site!,
    items: posts.map((p) => ({ title: p.title, description: p.description, pubDate: p.publishedAt, link: `/blog/${p.id}/` })),
    customData: '<language>ja</language>',
  });
}

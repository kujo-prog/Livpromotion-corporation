// AIアシスタント向けの要約（https://llmstxt.org/ の形式）。ビルド時にサイトの内容から生成する。
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { CYCLE, MVV, NAV, SITE } from '../consts';
import { getPosts } from '../lib/blog';

export async function GET({ site }: APIContext) {
  const u = (p: string) => new URL(p, site).href;
  const posts = await getPosts();
  const faqs = (await getCollection('faq')).sort((a, b) => a.data.order - b.data.order);
  const body = `# ${SITE.name}

> ${SITE.description}

- Mission: ${MVV.mission}
- Vision（目指す姿であり、現時点の順位・実績を示すものではありません）: ${MVV.vision}
- 進め方: ${CYCLE.map((c) => c.title).join(' → ')}
- 所在地: 広島県広島市中区

## 主要ページ

${NAV.map((n) => `- [${n.label}](${u(n.href)})`).join('\n')}
- [相談する](${u('/contact/')})

## よくある質問

${faqs.map((f) => `- [${f.data.question}](${u(`/faq/#${f.id}`)})`).join('\n')}

## ブログ（営業研究ノート）

${posts.map((p) => `- [${p.title}](${u(`/blog/${p.id}/`)}): ${p.description}`).join('\n')}

## Optional

- [質問と答えの全文](${u('/llms-full.txt')})
- [RSS](${u('/rss.xml')})
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

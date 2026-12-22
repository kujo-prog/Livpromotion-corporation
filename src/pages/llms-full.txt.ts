// FAQ の質問と答えの全文。AIが1つの問いに1つの答えを引用しやすい形で出力する。
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { CYCLE, FAQ_CATEGORIES, MVV, SITE, VALUES, type FaqCategory } from '../consts';
import { plain } from '../lib/jsonld';

export async function GET({ site }: APIContext) {
  const faqs = (await getCollection('faq')).sort((a, b) => a.data.order - b.data.order);
  const cats = Object.keys(FAQ_CATEGORIES) as FaqCategory[];
  const body = `# ${SITE.name} — 質問と答えの全文

> ${SITE.description}

出典: ${new URL('/faq/', site).href}

## 会社の考え方

Mission: ${MVV.mission}
Vision（目指す姿）: ${MVV.vision}
直近の Vision: ${MVV.visionNear}

### Value
${VALUES.map((v) => `${v.no}. ${v.title} ${v.body}`).join('\n')}

### 研究の進め方
${CYCLE.map((c) => `${c.no}. ${c.title}: ${c.body}`).join('\n')}

${cats
  .map(
    (c) => `## ${FAQ_CATEGORIES[c].label}

${faqs
  .filter((f) => f.data.category === c)
  .map((f) => `### ${f.data.question}\n\n${plain(f.body ?? '')}`)
  .join('\n\n')}`,
  )
  .join('\n\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

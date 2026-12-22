import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// FAQ：1問1ファイル。追加方法は docs/コンテンツ.md 第7章。
const faq = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({
    question: z.string(),
    category: z.enum(['sales', 'service', 'company']),
    order: z.number().default(999),
    updated: z.coerce.date(),
  }),
});

// ブログ（ローカル）：microCMS が未設定のときに表示するサンプル記事。
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string().optional(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
  }),
});

export const collections = { faq, blog };

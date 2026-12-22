// ブログ記事の取得口。microCMS が設定されていれば microCMS、なければローカルのMarkdown。
import { getCollection, render } from 'astro:content';
import { fetchAllBlogs, readMicroCmsConfig, type MicroCmsBlog } from './microcms';

export interface Post {
  id: string;
  title: string;
  description: string;
  category?: string;
  publishedAt: Date;
  updatedAt?: Date;
  image?: { url: string; width?: number; height?: number };
  source: 'microcms' | 'local';
  /** microCMS のとき：本文HTML */
  html?: string;
  /** ローカルのとき：Astro のコレクションID */
  entryId?: string;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function fromMicroCms(b: MicroCmsBlog): Post {
  const category = typeof b.category === 'string' ? b.category : b.category?.name;
  const text = stripHtml(b.content ?? '');
  return {
    id: b.id,
    title: b.title,
    description: b.description?.trim() || (text.length > 120 ? `${text.slice(0, 120)}…` : text),
    category: category || undefined,
    publishedAt: new Date(b.publishedAt ?? b.createdAt),
    updatedAt: b.revisedAt ? new Date(b.revisedAt) : undefined,
    image: b.eyecatch ?? undefined,
    source: 'microcms',
    html: b.content,
  };
}

let cache: Promise<Post[]> | undefined;

export function getPosts(): Promise<Post[]> {
  cache ??= load();
  return cache;
}

async function load(): Promise<Post[]> {
  const env = { ...process.env, ...import.meta.env } as Record<string, string | undefined>;
  const config = readMicroCmsConfig(env);
  if (config) {
    const blogs = await fetchAllBlogs(config);
    return blogs.map(fromMicroCms).sort(byDateDesc);
  }
  console.warn('[blog] microCMS が未設定のため、src/content/blog のサンプル記事を使います。');
  const entries = await getCollection('blog');
  return entries
    .map<Post>((e) => ({
      id: e.id,
      title: e.data.title,
      description: e.data.description,
      category: e.data.category,
      publishedAt: e.data.publishedAt,
      updatedAt: e.data.updatedAt,
      source: 'local',
      entryId: e.id,
    }))
    .sort(byDateDesc);
}

const byDateDesc = (a: Post, b: Post) => b.publishedAt.getTime() - a.publishedAt.getTime();

export async function renderLocal(entryId: string) {
  const entries = await getCollection('blog');
  const entry = entries.find((e) => e.id === entryId);
  if (!entry) throw new Error(`記事が見つかりません: ${entryId}`);
  return render(entry);
}

export const formatDate = (d: Date) =>
  `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;

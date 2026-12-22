// microCMS のコンテンツAPI（読み取り専用）をビルド時に呼ぶ最小クライアント。
// APIキーはビルド環境の変数からのみ読み、ブラウザへは出さない。

export interface MicroCmsImage { url: string; width?: number; height?: number }
export interface MicroCmsBlog {
  id: string;
  title: string;
  description?: string;
  content: string;
  category?: string | { name?: string } | null;
  eyecatch?: MicroCmsImage | null;
  publishedAt?: string;
  revisedAt?: string;
  createdAt: string;
  updatedAt: string;
}
interface ListResponse<T> { contents: T[]; totalCount: number; offset: number; limit: number }

export interface MicroCmsConfig { serviceDomain: string; apiKey: string; endpoint: string }

export function readMicroCmsConfig(env: Record<string, string | undefined>): MicroCmsConfig | null {
  const serviceDomain = env.MICROCMS_SERVICE_DOMAIN?.trim();
  const apiKey = env.MICROCMS_API_KEY?.trim();
  if (!serviceDomain || !apiKey) return null;
  return { serviceDomain, apiKey, endpoint: env.MICROCMS_BLOG_ENDPOINT?.trim() || 'blogs' };
}

/** 公開済みの記事を全件取得する（100件ずつページング）。 */
export async function fetchAllBlogs(
  config: MicroCmsConfig,
  fetcher: typeof fetch = fetch,
): Promise<MicroCmsBlog[]> {
  const all: MicroCmsBlog[] = [];
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const url = `https://${config.serviceDomain}.microcms.io/api/v1/${config.endpoint}?limit=${limit}&offset=${offset}&orders=-publishedAt`;
    const res = await fetcher(url, { headers: { 'X-MICROCMS-API-KEY': config.apiKey } });
    if (!res.ok) throw new Error(`microCMS の取得に失敗しました: ${res.status} ${res.statusText}`);
    const data = (await res.json()) as ListResponse<MicroCmsBlog>;
    all.push(...data.contents);
    if (offset + limit >= data.totalCount) break;
  }
  return all;
}

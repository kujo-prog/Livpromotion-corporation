/**
 * microCMS クライアントユーティリティ
 * 各APIエンドポイントへのフェッチ関数を提供する
 */

const SERVICE_DOMAIN = import.meta.env.VITE_MICROCMS_SERVICE_DOMAIN as string;
const API_KEY = import.meta.env.VITE_MICROCMS_API_KEY as string;
const BASE_URL = `https://${SERVICE_DOMAIN}.microcms.io/api/v1`;

/** microCMS共通レスポンス型 */
export interface MicroCMSListResponse<T> {
  contents: T[];
  totalCount: number;
  offset: number;
  limit: number;
}

/** microCMS共通フィールド */
export interface MicroCMSBase {
  id: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}

/** microCMS 画像フィールド型 */
export interface MicroCMSImage {
  url: string;
  height: number;
  width: number;
}

/** お知らせ */
export interface NewsItem extends MicroCMSBase {
  title: string;
  category: string;
  body: string;
}

/** メディア掲載実績 */
export interface MediaAppearanceItem extends MicroCMSBase {
  title: string;
  media_name: string;
  date: string;
  type: string;
}

/** 取材テーマ */
export interface InterviewTopicItem extends MicroCMSBase {
  title: string;
  description: string;
}

/** 専門コンテンツ */
export interface ExpertContentItem extends MicroCMSBase {
  title: string;
  body: string;
}

/** 導入事例 */
export interface CaseItem extends MicroCMSBase {
  title: string;
  client: string;
  summary: string;
  result?: string;
  category?: string;
  industry?: string;
  image?: MicroCMSImage;
}

/** 共通フェッチ関数 */
async function fetchMicroCMS<T>(
  endpoint: string,
  params?: Record<string, string | number>
): Promise<T> {
  const url = new URL(`${BASE_URL}/${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
  }

  const res = await fetch(url.toString(), {
    headers: {
      "X-MICROCMS-API-KEY": API_KEY,
    },
  });

  if (!res.ok) {
    throw new Error(`microCMS API error: ${res.status} ${res.statusText}`);
  }

  return res.json() as Promise<T>;
}

/** お知らせ一覧取得 */
export function fetchNews(limit = 10) {
  return fetchMicroCMS<MicroCMSListResponse<NewsItem>>("news", { limit });
}

/** お知らせをカテゴリで絞り込んで取得 */
export function fetchNewsByCategory(category: string, limit = 20) {
  return fetchMicroCMS<MicroCMSListResponse<NewsItem>>("news", {
    limit,
    filters: `category[equals]${category}`,
    orders: "-publishedAt",
  });
}

/** メディア掲載実績一覧取得 */
export function fetchMediaAppearances(limit = 20) {
  return fetchMicroCMS<MicroCMSListResponse<MediaAppearanceItem>>("media-appearances", {
    limit,
    orders: "-date",
  });
}

/** 取材テーマ一覧取得 */
export function fetchInterviewTopics(limit = 20) {
  return fetchMicroCMS<MicroCMSListResponse<InterviewTopicItem>>("interview-topics", { limit });
}

/** 取材テーマ単件取得 */
export function fetchInterviewTopicById(id: string) {
  return fetchMicroCMS<InterviewTopicItem>(`interview-topics/${id}`);
}

/** 専門コンテンツ一覧取得 */
export function fetchExpertContents(limit = 10) {
  return fetchMicroCMS<MicroCMSListResponse<ExpertContentItem>>("expert-contents", { limit });
}

/** 導入事例一覧取得 */
export function fetchCases(limit = 10) {
  return fetchMicroCMS<MicroCMSListResponse<CaseItem>>("cases", { limit });
}
/** 募集要項 */
export interface JobListingItem extends MicroCMSBase {
  type: string;        // 雇用形態（正社員・アルバイト・業務委託 など）
  role: string;        // 職種名
  location: string;    // 勤務地
  detail: string;      // 仕事内容
  status: string;      // 募集状況（募集中・募集終了 など）
}

/** 導入事例 */
/** 募集要項一覧取得 */
export function fetchJobListings(limit = 20) {
  return fetchMicroCMS<MicroCMSListResponse<JobListingItem>>("job-listings", {
    limit,
    orders: "-publishedAt",
  });
}

/** 導入事例一覧取得 */

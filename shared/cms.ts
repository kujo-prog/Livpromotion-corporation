/** Public CMS data only. Never add API credentials or arbitrary CMS fields here. */
export const CMS_ENDPOINTS = [
  "cases", "news", "interview-topics", "media-appearances", "job-listings",
] as const;
export type CmsEndpoint = (typeof CMS_ENDPOINTS)[number];
export type CmsInput = {
  endpoint: CmsEndpoint;
  id?: string;
  limit?: number;
  category?: string;
  all?: boolean;
};
export interface MicroCMSBase {
  id: string;
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  revisedAt: string;
}
export interface MicroCMSImage { url: string; height: number; width: number }
export interface MicroCMSListResponse<T> {
  contents: T[];
  totalCount: number;
  offset: number;
  limit: number;
}
export interface NewsItem extends MicroCMSBase { title: string; category: string; body: string }
export interface InterviewTopicItem extends MicroCMSBase { title: string; description: string }
export interface MediaAppearanceItem extends MicroCMSBase {
  title: string; media_name: string; date: string; type: string;
}
export interface CaseItem extends MicroCMSBase {
  title: string; client: string; summary: string;
  result?: string; category?: string; industry?: string; image?: MicroCMSImage;
}
export interface JobListingItem extends MicroCMSBase {
  type: string; role: string; location: string; detail: string; status: string;
}
/** Compatibility type for the removed endpoint. Its collection is always empty. */
export interface ExpertContentItem extends MicroCMSBase { title: string; body: string }
export interface CmsItemMap {
  cases: CaseItem;
  news: NewsItem;
  "interview-topics": InterviewTopicItem;
  "media-appearances": MediaAppearanceItem;
  "job-listings": JobListingItem;
}
export type PublicCmsItem = CmsItemMap[CmsEndpoint];
export type PublicCmsResponse = PublicCmsItem | MicroCMSListResponse<PublicCmsItem> | null;

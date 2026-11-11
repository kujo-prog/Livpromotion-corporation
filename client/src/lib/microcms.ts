import { trpc } from "./trpc";
import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "../../../server/routers";
import type {
  CmsEndpoint, CmsInput, CmsItemMap, MicroCMSListResponse, ExpertContentItem,
} from "@shared/cms";
export type * from "@shared/cms";

/** Exact inputs shared by page hooks and the route-specific SSR prefetch. */
export const cmsQueries = {
  homeCases: { endpoint: "cases", limit: 3 },
  homeNews: { endpoint: "news", limit: 5 },
  companyNews: { endpoint: "news", limit: 10 },
  cases: { endpoint: "cases", all: true },
  csrNews: { endpoint: "news", category: "社会活動", all: true },
  news: { endpoint: "news", all: true },
  jobs: { endpoint: "job-listings", all: true },
  appearances: { endpoint: "media-appearances", all: true },
  topics: { endpoint: "interview-topics", all: true },
} as const satisfies Record<string, CmsInput>;
export const cmsQueryOptions = { staleTime: 5_000, refetchInterval: 5_000 } as const;

/** Reads hydrated tRPC keys on the first render; no effect-based copying of data. */
export function useCmsList<E extends CmsEndpoint>(input: CmsInput & { endpoint: E }) {
  return trpc.publicCms.get.useQuery(input, {
    ...cmsQueryOptions,
    select: data => data as MicroCMSListResponse<CmsItemMap[E]>,
  });
}
export function useCmsDetail<E extends CmsEndpoint>(endpoint: E, id: string) {
  return trpc.publicCms.get.useQuery({ endpoint, id }, {
    ...cmsQueryOptions,
    enabled: Boolean(id),
    select: data => data as CmsItemMap[E] | null,
  });
}

// Compatibility helpers also use the public server procedure, never microCMS directly.
let publicClient: ReturnType<typeof createTRPCProxyClient<AppRouter>> | undefined;
function fetchPublicCms(input: CmsInput) {
  publicClient ??= createTRPCProxyClient<AppRouter>({
    links: [httpBatchLink({ url: "/api/trpc", transformer: superjson })],
  });
  return publicClient.publicCms.get.query(input);
}
export async function fetchNews(limit = 10) {
  return await fetchPublicCms({ endpoint: "news", limit }) as MicroCMSListResponse<CmsItemMap["news"]>;
}
export async function fetchNewsByCategory(category: string, limit = 20) {
  return await fetchPublicCms({ endpoint: "news", category, limit }) as MicroCMSListResponse<CmsItemMap["news"]>;
}
export async function fetchNewsById(id: string) {
  return await fetchPublicCms({ endpoint: "news", id }) as CmsItemMap["news"] | null;
}
export async function fetchMediaAppearances(limit = 20) {
  return await fetchPublicCms({ endpoint: "media-appearances", limit }) as MicroCMSListResponse<CmsItemMap["media-appearances"]>;
}
export async function fetchInterviewTopics(limit = 20) {
  return await fetchPublicCms({ endpoint: "interview-topics", limit }) as MicroCMSListResponse<CmsItemMap["interview-topics"]>;
}
export async function fetchInterviewTopicById(id: string) {
  return await fetchPublicCms({ endpoint: "interview-topics", id }) as CmsItemMap["interview-topics"] | null;
}
export async function fetchCases(limit = 10) {
  return await fetchPublicCms({ endpoint: "cases", limit }) as MicroCMSListResponse<CmsItemMap["cases"]>;
}
export async function fetchJobListings(limit = 20) {
  return await fetchPublicCms({ endpoint: "job-listings", limit }) as MicroCMSListResponse<CmsItemMap["job-listings"]>;
}
/** Removed API: retain the legacy Media page's error/static-fallback behavior
 * without making a request to a deleted endpoint or exposing a credential. */
export async function fetchExpertContents(_limit = 10): Promise<MicroCMSListResponse<ExpertContentItem>> {
  throw new Error("Expert content API is unavailable");
}

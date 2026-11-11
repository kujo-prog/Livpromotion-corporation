import type { QueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "../lib/trpc";
import { cmsQueries } from "../lib/microcms";
import type { CmsInput, NewsItem, InterviewTopicItem } from "@shared/cms";

export type CmsLoader = (input: CmsInput) => Promise<any>;
export type PrefetchedContent = {
  newsDetail?: NewsItem | null;
  interviewDetail?: InterviewTopicItem | null;
  notFound?: boolean;
};

/** Uses precisely the object shape consumed by useCmsList/useCmsDetail. */
export async function prefetchContentForPath(
  path: string,
  queryClient: QueryClient,
  load: CmsLoader,
): Promise<PrefetchedContent> {
  const pathname = path.split(/[?#]/, 1)[0];
  const seed = async (input: CmsInput) => {
    const data = await load(input);
    queryClient.setQueryData(getQueryKey(trpc.publicCms.get, input, "query"), data);
    return data;
  };
  switch (pathname) {
    case "/": await Promise.all([seed(cmsQueries.homeCases), seed(cmsQueries.homeNews)]); return {};
    case "/company": await seed(cmsQueries.companyNews); return {};
    case "/cases": await seed(cmsQueries.cases); return {};
    case "/csr": await seed(cmsQueries.csrNews); return {};
    case "/recruit": await seed(cmsQueries.jobs); return {};
    case "/news": await seed(cmsQueries.news); return {};
    // Search scope excludes Media; preserve its original client/static fallback.
    case "/media": return {};
  }
  const detail = /^\/(news|interview-topics)\/([^/]+)$/.exec(pathname);
  if (!detail) return {};
  let id: string;
  try { id = decodeURIComponent(detail[2]); } catch { return { notFound: true }; }
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return { notFound: true };
  const endpoint = detail[1] as "news" | "interview-topics";
  let data: NewsItem | InterviewTopicItem | null;
  try {
    data = await seed({ endpoint, id });
  } catch (error) {
    // Only a genuine miss can produce 404. Outages propagate to SSR's fallback.
    if (error && typeof error === "object" && "code" in error && error.code === "NOT_FOUND") {
      data = null;
      queryClient.setQueryData(getQueryKey(trpc.publicCms.get, { endpoint, id }, "query"), null);
    } else throw error;
  }
  return endpoint === "news"
    ? { newsDetail: data as NewsItem | null, notFound: data === null }
    : { interviewDetail: data as InterviewTopicItem | null, notFound: data === null };
}

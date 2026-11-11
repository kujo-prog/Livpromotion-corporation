import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider, dehydrate } from "@tanstack/react-query";
import { Router } from "wouter";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import { trpc } from "@/lib/trpc";
import { metaForPath, matchPageRoute } from "@shared/site";
import { buildStructuredData } from "@shared/structured-data";
import { prefetchContentForPath, type CmsLoader } from "./ssr/content";
import App from "./App";

export async function render(url: string, load: CmsLoader) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000, refetchOnWindowFocus: false } } });
  const qi = url.indexOf("?");
  const ssrPath = qi < 0 ? url : url.slice(0, qi);
  const ssrSearch = qi < 0 ? "" : url.slice(qi + 1);
  const matched = matchPageRoute(ssrPath);
  // Do not query CMS for unknown paths, assets, API or any private data.
  const content = matched ? await prefetchContentForPath(ssrPath, queryClient, load) : {};
  const head = metaForPath(ssrPath, content.newsDetail || content.interviewDetail, content.notFound);
  head.structuredData = buildStructuredData(ssrPath, head, content.newsDetail);
  const trpcClient = trpc.createClient({ links: [httpBatchLink({ url: "/api/trpc", transformer: superjson })] });
  try {
    const html = renderToString(
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <Router ssrPath={ssrPath} ssrSearch={ssrSearch}><App /></Router>
        </QueryClientProvider>
      </trpc.Provider>
    );
    return { html, head, dehydratedState: dehydrate(queryClient) };
  } finally {
    queryClient.clear();
  }
}

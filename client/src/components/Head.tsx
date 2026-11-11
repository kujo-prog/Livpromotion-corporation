import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/lib/trpc";
import { matchPageRoute, metaForPath, SITE_ORIGIN } from "@shared/site";
import type { NewsItem } from "@shared/cms";
import { buildStructuredData, serializeStructuredData } from "@shared/structured-data";

export default function Head() {
  const [location] = useLocation();
  const queryClient = useQueryClient();
  useEffect(() => {
    const sync = () => {
      const match = matchPageRoute(location);
      let record: { title?: string; body?: string; description?: string } | null | undefined;
      if (match?.id && (match.route.key === "newsDetail" || match.route.key === "interviewDetail")) {
        const endpoint = match.route.key === "newsDetail" ? "news" : "interview-topics";
        record = queryClient.getQueryData(getQueryKey(trpc.publicCms.get, { endpoint, id: match.id }, "query"));
      }
      const meta = metaForPath(location, record, record === null);
      document.title = meta.title;
      const setMeta = (key: string, value: string, property = false) => {
        const attr = property ? "property" : "name";
        let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
        if (!element) { element = document.createElement("meta"); element.setAttribute(attr, key); document.head.appendChild(element); }
        element.content = value;
      };
      setMeta("description", meta.description);
      setMeta("og:title", meta.title, true);
      setMeta("og:description", meta.description, true);
      setMeta("og:type", meta.ogType || "website", true);
      // Only OGP/X image fields are normalized. Existing unrelated head data
      // and JSON-LD remain owned by their unchanged synchronization below.
      const setImageMeta = (key: string, value: string | undefined, property = false) => {
        const elements = Array.from(document.head.querySelectorAll<HTMLMetaElement>(`meta[property="${key}"],meta[name="${key}"]`));
        if (value === undefined) { elements.forEach(element => element.remove()); return; }
        const element = elements.shift() || document.createElement("meta");
        element.setAttribute(property ? "property" : "name", key);
        element.removeAttribute(property ? "name" : "property");
        element.content = value;
        if (!element.parentNode) document.head.appendChild(element);
        elements.forEach(duplicate => duplicate.remove());
      };
      const image = !meta.noindex && !meta.notFound ? meta.ogImage : undefined;
      setImageMeta("og:image", image?.url, true);
      setImageMeta("og:image:type", image?.type, true);
      setImageMeta("og:image:width", image ? String(image.width) : undefined, true);
      setImageMeta("og:image:height", image ? String(image.height) : undefined, true);
      setImageMeta("og:image:alt", image?.alt, true);
      setImageMeta("twitter:image", image?.url);
      setImageMeta("twitter:image:alt", image?.alt);
      setImageMeta("twitter:card", image ? "summary_large_image" : "summary");
      setMeta("twitter:title", meta.title);
      setMeta("twitter:description", meta.description);
      setMeta("robots", meta.noindex || meta.notFound ? "noindex, follow" : "index, follow");
      const url = meta.canonicalPath ? SITE_ORIGIN + meta.canonicalPath : undefined;
      let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (url) {
        if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
        canonical.href = url;
        setMeta("og:url", url, true);
      } else {
        canonical?.remove(); document.head.querySelector('meta[property="og:url"]')?.remove();
      }
      const graph = buildStructuredData(location, meta, match?.route.key === "newsDetail" ? record as NewsItem | null | undefined : undefined);
      let structured = document.head.querySelector<HTMLScriptElement>('script#site-structured-data');
      if (graph) {
        if (!structured) { structured = document.createElement("script"); structured.id = "site-structured-data"; structured.type = "application/ld+json"; document.head.appendChild(structured); }
        structured.textContent = serializeStructuredData(graph);
      } else structured?.remove();
    };
    sync();
    const unsubscribe = queryClient.getQueryCache().subscribe(sync);
    return unsubscribe;
  }, [location, queryClient]);
  return null;
}

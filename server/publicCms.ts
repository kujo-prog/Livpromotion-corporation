import { TRPCError } from "@trpc/server";
import { z } from "zod";
import sanitizeHtml from "sanitize-html";
import { publicProcedure, router } from "./_core/trpc";
import {
  CMS_ENDPOINTS,
  type CmsEndpoint, type CmsInput, type CmsItemMap, type MicroCMSListResponse,
  type PublicCmsItem, type PublicCmsResponse,
} from "../shared/cms";

// Strict: no draftKey, offsets, custom filters, fields, or arbitrary endpoints.
export const publicCmsInput = z.object({
  endpoint: z.enum(CMS_ENDPOINTS),
  id: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/).optional(),
  limit: z.number().int().min(1).max(100).optional(),
  category: z.string().min(1).max(80).regex(/^[^\[\],&?\x00-\x1f]+$/).optional(),
  all: z.boolean().optional(),
}).strict().superRefine((input, ctx) => {
  if (input.category && input.endpoint !== "news") {
    ctx.addIssue({ code: "custom", message: "Category is available only for news" });
  }
  if (input.id && (input.all || input.limit || input.category)) {
    ctx.addIssue({ code: "custom", message: "Detail reads cannot include list options" });
  }
});

const CACHE_MS = 5_000; // With the 5s client refresh, edits appear within 30s.
const READ_TIMEOUT_MS = 5_000;
const LOAD_TIMEOUT_MS = 20_000;
const MAX_RESPONSE_BYTES = 4 * 1024 * 1024;
const MAX_CACHE_ENTRIES = 256;
const cache = new Map<string, { expires: number; data: PublicCmsResponse }>();
const pending = new Map<string, Promise<PublicCmsResponse>>();
const baseFields = ["id", "createdAt", "updatedAt", "publishedAt", "revisedAt"];
const fields: Record<CmsEndpoint, string[]> = {
  news: ["title", "category", "body"],
  cases: ["title", "client", "summary", "result", "category", "industry", "image"],
  "interview-topics": ["title", "description"],
  "media-appearances": ["title", "media_name", "date", "type"],
  "job-listings": ["type", "role", "location", "detail", "status"],
};

function unavailable(): TRPCError {
  return new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "公開コンテンツを取得できません。しばらくしてから再度お試しください。" });
}
function string(value: unknown): string { return typeof value === "string" ? value : ""; }
function safeImageUrl(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch { /* Invalid image URLs are omitted. */ }
}

/** Parser-based rich HTML sanitization, restricted to editorial content. */
export function sanitizeCmsHtml(value: unknown): string {
  const html = string(value);
  if (html.length > 1_000_000) throw unavailable();
  return sanitizeHtml(html, {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags.filter(tag => tag !== "h1"),
      "img", "figure", "figcaption", "picture", "source", "s", "del", "ins", "sub", "sup",
    ],
    // CMS headings are subordinate to the page's primary title.
    transformTags: {
      h1: "h2",
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          ...(attribs.target === "_blank" ? { rel: "noopener noreferrer" } : {}),
        },
      }),
    },
    allowedAttributes: {
      "*": ["class", "id", "style"],
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      source: ["src", "type"],
      ol: ["start", "reversed", "type"],
      li: ["value"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"], source: ["http", "https"] },
    allowProtocolRelative: false,
    allowedStyles: {
      "*": {
        color: [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
        "background-color": [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s.,%]+\)$/i, /^[a-z]+$/i],
        "text-align": [/^(left|right|center|justify)$/],
        "font-weight": [/^(normal|bold|[1-9]00)$/],
        "font-style": [/^(normal|italic)$/],
        "text-decoration": [/^(none|underline|line-through)$/],
        "font-size": [/^\d+(\.\d+)?(px|em|rem|%)$/],
        "line-height": [/^\d+(\.\d+)?(px|em|rem|%)?$/],
      },
    },
    nestingLimit: 100,
  });
}

/** Explicit projection: never spread a CMS response into public data. */
function project(endpoint: CmsEndpoint, raw: Record<string, unknown>): PublicCmsItem {
  const base = {
    id: string(raw.id), createdAt: string(raw.createdAt), updatedAt: string(raw.updatedAt),
    publishedAt: string(raw.publishedAt), revisedAt: string(raw.revisedAt),
  };
  switch (endpoint) {
    case "news": return { ...base, title: string(raw.title), category: string(raw.category), body: sanitizeCmsHtml(raw.body) };
    case "interview-topics": return { ...base, title: string(raw.title), description: string(raw.description) };
    case "media-appearances": return {
      ...base, title: string(raw.title), media_name: string(raw.media_name), date: string(raw.date), type: string(raw.type),
    };
    case "job-listings": return {
      ...base, type: string(raw.type), role: string(raw.role), location: string(raw.location), detail: string(raw.detail), status: string(raw.status),
    };
    case "cases": {
      const image = raw.image && typeof raw.image === "object" ? raw.image as Record<string, unknown> : undefined;
      const url = safeImageUrl(image?.url);
      return {
        ...base, title: string(raw.title), client: string(raw.client), summary: string(raw.summary),
        ...(typeof raw.result === "string" ? { result: raw.result } : {}),
        ...(typeof raw.category === "string" ? { category: raw.category } : {}),
        ...(typeof raw.industry === "string" ? { industry: raw.industry } : {}),
        ...(url ? { image: { url, width: typeof image?.width === "number" ? image.width : 0, height: typeof image?.height === "number" ? image.height : 0 } } : {}),
      };
    }
  }
}

// Read and parse the body under the same abort deadline; reject unbounded payloads.
async function cmsGet(endpoint: CmsEndpoint, params: URLSearchParams, deadline: number, id?: string): Promise<{ status: number; data?: Record<string, unknown> }> {
  const key = process.env.VITE_MICROCMS_API_KEY;
  const domain = process.env.MICROCMS_SERVICE_DOMAIN || process.env.VITE_MICROCMS_SERVICE_DOMAIN || "livpromotion";
  if (!key || !/^[a-z0-9][a-z0-9-]*$/i.test(domain)) throw unavailable();
  const remaining = Math.min(READ_TIMEOUT_MS, deadline - Date.now());
  if (remaining <= 0) throw unavailable();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), remaining);
  try {
    params.set("fields", [...baseFields, ...fields[endpoint]].join(","));
    const url = `https://${domain}.microcms.io/api/v1/${endpoint}${id ? `/${encodeURIComponent(id)}` : ""}?${params}`;
    const res = await fetch(url, {
      method: "GET", headers: { "X-MICROCMS-API-KEY": key }, signal: controller.signal,
      redirect: "error",
    });
    if (res.status === 404) return { status: 404 };
    if (!res.ok || !res.body) throw unavailable();
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let bytes = 0;
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > MAX_RESPONSE_BYTES) { await reader.cancel(); throw unavailable(); }
      chunks.push(chunk.value);
    }
    const data: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!data || typeof data !== "object" || Array.isArray(data)) throw unavailable();
    return { status: res.status, data: data as Record<string, unknown> };
  } catch { throw unavailable(); }
  finally { clearTimeout(timer); }
}

async function load(input: CmsInput): Promise<PublicCmsResponse> {
  const deadline = Date.now() + LOAD_TIMEOUT_MS;
  if (input.id) {
    const response = await cmsGet(input.endpoint, new URLSearchParams(), deadline, input.id);
    if (response.status === 404) {
      // A removed/broken endpoint is an outage, not evidence that this article is missing.
      const probe = await cmsGet(input.endpoint, new URLSearchParams({ limit: "1" }), deadline);
      if (probe.status === 404) throw unavailable();
      if (!probe.data || !Array.isArray(probe.data.contents) ||
          typeof probe.data.totalCount !== "number" || !Number.isInteger(probe.data.totalCount) ||
          probe.data.totalCount < 0) throw unavailable();
      return null;
    }
    const item = response.data!;
    if (!string(item.id) || !string(item.publishedAt)) throw unavailable();
    return project(input.endpoint, item);
  }

  const pageSize = input.all ? 100 : (input.limit ?? 10);
  const contents: PublicCmsItem[] = [];
  let offset = 0;
  let totalCount = 0;
  do {
    const params = new URLSearchParams({ limit: String(pageSize), offset: String(offset) });
    if (input.endpoint === "media-appearances") params.set("orders", "-date");
    else if (input.endpoint === "news" || input.endpoint === "job-listings") params.set("orders", "-publishedAt");
    if (input.category) params.set("filters", `category[equals]${input.category}`);
    const response = await cmsGet(input.endpoint, params, deadline);
    if (response.status === 404) throw unavailable();
    const data = response.data!;
    if (!Array.isArray(data.contents) || typeof data.totalCount !== "number" || !Number.isInteger(data.totalCount) || data.totalCount < 0) throw unavailable();
    totalCount = data.totalCount;
    for (const raw of data.contents) {
      if (!raw || typeof raw !== "object" || !string(raw.id) || !string(raw.publishedAt)) throw unavailable();
      contents.push(project(input.endpoint, raw as Record<string, unknown>));
    }
    offset += data.contents.length;
    if (!input.all || offset >= totalCount) break;
    // Never return a silently truncated collection when an upstream page stalls.
    if (data.contents.length === 0 || Date.now() >= deadline) throw unavailable();
  } while (offset < totalCount);
  return { contents, totalCount, offset: 0, limit: input.all ? contents.length : pageSize };
}

/** Viewer-independent published read; callable directly by SSR/sitemap without req or user. */
export async function readPublicCms(input: CmsInput): Promise<PublicCmsResponse> {
  const parsed = publicCmsInput.safeParse(input);
  if (!parsed.success) throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid public CMS query" });
  const normalized = parsed.data;
  const cacheKey = JSON.stringify([normalized.endpoint, normalized.id ?? "", normalized.limit ?? 10, normalized.category ?? "", normalized.all ?? false]);
  const cached = cache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return structuredClone(cached.data);
  cache.delete(cacheKey);
  const inFlight = pending.get(cacheKey);
  if (inFlight) return structuredClone(await inFlight);
  // Start TTL at request start, not after a long multi-page fetch completes.
  const expires = Date.now() + CACHE_MS;
  const task = load(normalized).then(data => {
    cache.forEach((value, key) => { if (value.expires <= Date.now()) cache.delete(key); });
    if (cache.size >= MAX_CACHE_ENTRIES) cache.delete(cache.keys().next().value!);
    if (expires > Date.now()) cache.set(cacheKey, { data, expires });
    return data;
  }).finally(() => pending.delete(cacheKey));
  pending.set(cacheKey, task);
  return structuredClone(await task);
}

export async function listAllPublished<E extends CmsEndpoint>(endpoint: E): Promise<MicroCMSListResponse<CmsItemMap[E]>> {
  return await readPublicCms({ endpoint, all: true }) as MicroCMSListResponse<CmsItemMap[E]>;
}
export async function listAllNews(): Promise<MicroCMSListResponse<CmsItemMap["news"]>> {
  return listAllPublished("news");
}
export const publicCmsRouter = router({
  get: publicProcedure.input(publicCmsInput).query(({ input }) => readPublicCms(input)),
});

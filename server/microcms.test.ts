import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CmsEndpoint } from "../shared/cms";

const base = {
  id: "fixture-published",
  createdAt: "2026-01-10T00:00:00.000Z",
  updatedAt: "2026-01-11T00:00:00.000Z",
  publishedAt: "2026-01-10T00:00:00.000Z",
  revisedAt: "2026-01-11T00:00:00.000Z",
};

// These are the five real public endpoint names; expert-contents is removed.
const fixtures: Record<CmsEndpoint, Record<string, unknown>> = {
  news: {
    ...base,
    title: "Fixture news",
    category: "お知らせ",
    body: "<p>Published news</p>",
  },
  "media-appearances": {
    ...base,
    title: "Fixture media",
    media_name: "Fixture Times",
    date: "2026-01-10",
    type: "新聞",
  },
  "interview-topics": {
    ...base,
    title: "Fixture topic",
    description: "Public interview topic",
  },
  "job-listings": {
    ...base,
    type: "正社員",
    role: "営業",
    location: "広島",
    detail: "Public job details",
    status: "募集中",
  },
  cases: {
    ...base,
    title: "Fixture case",
    client: "Fixture client",
    summary: "Public case summary",
    result: "Fixture result",
    category: "営業",
    industry: "小売",
    image: {
      url: "https://images.example.invalid/case.png",
      width: 640,
      height: 480,
    },
  },
};

let readPublicCms: (typeof import("./publicCms"))["readPublicCms"];
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(async () => {
  vi.resetModules();
  vi.stubEnv("VITE_MICROCMS_API_KEY", "fixture-only-not-a-real-key");
  vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "fixture-only");
  vi.stubEnv("VITE_MICROCMS_SERVICE_DOMAIN", "fixture-only");
  fetchMock = vi.fn(() => {
    throw new Error(
      "Unconfigured network access is forbidden in CMS unit tests"
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  ({ readPublicCms } = await import("./publicCms"));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("readPublicCms — five endpoint fixtures, no real network", () => {
  it.each(Object.keys(fixtures) as CmsEndpoint[])(
    "reads and projects the actual %s endpoint from a mocked published response",
    async endpoint => {
      fetchMock.mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            contents: [
              {
                ...fixtures[endpoint],
                internalNote: "DO-NOT-EXPOSE",
                draftKey: "fixture-draft",
              },
            ],
            totalCount: 1,
            offset: 0,
            limit: 1,
            privateMetadata: "DO-NOT-EXPOSE",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

      const result = await readPublicCms({ endpoint, limit: 1 });

      expect(result).toEqual({
        contents: [fixtures[endpoint]],
        totalCount: 1,
        offset: 0,
        limit: 1,
      });
      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [url, init] = fetchMock.mock.calls[0] as unknown as [
        string,
        RequestInit,
      ];
      const parsed = new URL(url);
      expect(parsed.origin).toBe("https://fixture-only.microcms.io");
      expect(parsed.pathname).toBe(`/api/v1/${endpoint}`);
      expect(parsed.searchParams.get("limit")).toBe("1");
      expect(parsed.searchParams.get("offset")).toBe("0");
      expect(parsed.searchParams.has("draftKey")).toBe(false);
      expect(parsed.searchParams.get("fields")?.split(",")).toEqual(
        Object.keys(fixtures[endpoint])
      );
      expect(init).toMatchObject({
        method: "GET",
        redirect: "error",
        headers: { "X-MICROCMS-API-KEY": "fixture-only-not-a-real-key" },
      });
      expect(init.signal).toBeInstanceOf(AbortSignal);
      expect(JSON.stringify(result)).not.toContain("DO-NOT-EXPOSE");
      expect(JSON.stringify(result)).not.toContain(
        "fixture-only-not-a-real-key"
      );
    }
  );
});

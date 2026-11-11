import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CmsInput, MicroCMSListResponse, NewsItem } from "../shared/cms";

const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);
const FAKE_KEY = "public-cms-fixture-not-a-real-secret";
const base = {
  id: "published-fixture",
  createdAt: "2026-01-10T00:00:00.000Z",
  updatedAt: "2026-01-11T00:00:00.000Z",
  publishedAt: "2026-01-10T00:00:00.000Z",
  revisedAt: "2026-01-11T00:00:00.000Z",
};

function news(id = base.id, extra: Record<string, unknown> = {}) {
  return {
    ...base,
    id,
    title: "Published fixture",
    category: "お知らせ",
    body: "<p>Public content</p>",
    ...extra,
  };
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function page(contents: unknown[] = [news()], totalCount = contents.length) {
  return { contents, totalCount, offset: 0, limit: 100 };
}

let readPublicCms: (typeof import("./publicCms"))["readPublicCms"];
let sanitizeCmsHtml: (typeof import("./publicCms"))["sanitizeCmsHtml"];
let listAllPublished: (typeof import("./publicCms"))["listAllPublished"];
let listAllNews: (typeof import("./publicCms"))["listAllNews"];
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(async () => {
  // Isolate both the module cache and its in-flight map between tests.
  vi.resetModules();
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(NOW);
  vi.stubEnv("VITE_MICROCMS_API_KEY", FAKE_KEY);
  vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "public-fixture");
  vi.stubEnv("VITE_MICROCMS_SERVICE_DOMAIN", "public-fixture");
  fetchMock = vi.fn(() => {
    throw new Error(
      "Unconfigured network access is forbidden in public CMS tests"
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  ({ readPublicCms, sanitizeCmsHtml, listAllPublished, listAllNews } =
    await import("./publicCms"));
});

afterEach(() => {
  try {
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});

function readUnknown(input: unknown) {
  return readPublicCms(input as CmsInput);
}

function request(index = 0) {
  const [rawUrl, init] = fetchMock.mock.calls[index] as unknown as [
    string,
    RequestInit,
  ];
  return { url: new URL(rawUrl), init };
}

function requireUnavailable(promise: Promise<unknown>) {
  // Attach the rejection assertion before advancing fake timers.
  return expect(promise).rejects.toMatchObject({
    code: "SERVICE_UNAVAILABLE",
    message:
      "公開コンテンツを取得できません。しばらくしてから再度お試しください。",
  });
}

describe("public CMS input allowlist", () => {
  it.each([
    ["draftKey", { endpoint: "news", draftKey: "fixture-draft" }],
    ["arbitrary endpoint", { endpoint: "private-content" }],
    ["removed expert endpoint", { endpoint: "expert-contents" }],
    ["endpoint traversal", { endpoint: "../news" }],
    ["offset", { endpoint: "news", offset: 100 }],
    ["custom filter", { endpoint: "news", filters: "status[equals]draft" }],
    ["custom fields", { endpoint: "news", fields: "id,privateNote" }],
    ["custom order", { endpoint: "news", orders: "createdAt" }],
    ["arbitrary URL", { endpoint: "news", url: "https://example.invalid" }],
    ["credentials", { endpoint: "news", apiKey: FAKE_KEY }],
    ["detail traversal", { endpoint: "news", id: "../draft" }],
    ["detail query injection", { endpoint: "news", id: "item?draftKey=x" }],
    ["empty detail ID", { endpoint: "news", id: "" }],
    ["oversized detail ID", { endpoint: "news", id: "a".repeat(129) }],
    ["zero limit", { endpoint: "news", limit: 0 }],
    ["oversized limit", { endpoint: "news", limit: 101 }],
    ["fractional limit", { endpoint: "news", limit: 1.5 }],
    ["string limit", { endpoint: "news", limit: "10" }],
    ["empty category", { endpoint: "news", category: "" }],
    ["oversized category", { endpoint: "news", category: "a".repeat(81) }],
    [
      "category filter injection",
      { endpoint: "news", category: "x[or]status[equals]draft" },
    ],
    [
      "category query injection",
      { endpoint: "news", category: "x&draftKey=y" },
    ],
    ["category control character", { endpoint: "news", category: "x\ny" }],
    ["category on non-news", { endpoint: "cases", category: "example" }],
    ["detail plus all", { endpoint: "news", id: "item", all: true }],
    ["detail plus limit", { endpoint: "news", id: "item", limit: 1 }],
    [
      "detail plus category",
      { endpoint: "news", id: "item", category: "お知らせ" },
    ],
    ["non-boolean all", { endpoint: "news", all: "true" }],
    ["missing endpoint", {}],
    ["null", null],
  ])("rejects %s before any mocked upstream request", async (_label, input) => {
    await expect(readUnknown(input)).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("constructs a fixed-origin GET with selected fields, encoded category, and no draft parameters", async () => {
    fetchMock.mockResolvedValueOnce(json(page()));
    await readPublicCms({
      endpoint: "news",
      category: "広報 / お知らせ",
      limit: 100,
    });
    const { url, init } = request();
    expect(url.origin).toBe("https://public-fixture.microcms.io");
    expect(url.pathname).toBe("/api/v1/news");
    expect(url.searchParams.get("filters")).toBe(
      "category[equals]広報 / お知らせ"
    );
    expect(url.searchParams.get("orders")).toBe("-publishedAt");
    expect(url.searchParams.get("limit")).toBe("100");
    expect(url.searchParams.get("fields")).toBe(
      "id,createdAt,updatedAt,publishedAt,revisedAt,title,category,body"
    );
    expect([...url.searchParams.keys()].sort()).toEqual([
      "fields",
      "filters",
      "limit",
      "offset",
      "orders",
    ]);
    expect(init).toMatchObject({
      method: "GET",
      redirect: "error",
      headers: { "X-MICROCMS-API-KEY": FAKE_KEY },
    });
  });

  it("accepts a safe detail ID and omits list-only query options", async () => {
    fetchMock.mockResolvedValueOnce(json(news("item_123-ABC")));
    expect(
      await readPublicCms({ endpoint: "news", id: "item_123-ABC" })
    ).toEqual(news("item_123-ABC"));
    expect(request().url.pathname).toBe("/api/v1/news/item_123-ABC");
    expect([...request().url.searchParams.keys()]).toEqual(["fields"]);
  });
});

describe("public CMS DTO projection", () => {
  it("drops unallowlisted collection and article fields, including nested credentials and draft metadata", async () => {
    fetchMock.mockResolvedValueOnce(
      json({
        ...page([
          news(undefined, {
            draftKey: "DRAFT-MARKER",
            apiKey: FAKE_KEY,
            privateNote: "PRIVATE-MARKER",
            author: { email: "private@example.invalid" },
          }),
        ]),
        privateMetadata: { token: "PRIVATE-MARKER" },
      })
    );
    const result = await readPublicCms({ endpoint: "news", limit: 1 });
    expect(result).toEqual({
      contents: [news()],
      totalCount: 1,
      offset: 0,
      limit: 1,
    });
    for (const marker of [
      "DRAFT-MARKER",
      "PRIVATE-MARKER",
      FAKE_KEY,
      "private@example.invalid",
    ]) {
      expect(JSON.stringify(result)).not.toContain(marker);
    }
  });

  it("projects detail data using the same allowlist as list data", async () => {
    fetchMock.mockResolvedValueOnce(
      json(
        news(undefined, { secret: "DO-NOT-EXPOSE", draftKey: "fixture-draft" })
      )
    );
    expect(await readPublicCms({ endpoint: "news", id: base.id })).toEqual(
      news()
    );
  });

  it("normalizes unexpected text field types instead of exposing objects", async () => {
    fetchMock.mockResolvedValueOnce(
      json(
        news(undefined, {
          title: { secret: "DO-NOT-EXPOSE" },
          category: ["private"],
          body: null,
          createdAt: 123,
        })
      )
    );
    expect(await readPublicCms({ endpoint: "news", id: base.id })).toEqual(
      news(undefined, { title: "", category: "", body: "", createdAt: "" })
    );
  });

  it("keeps only the image URL and dimensions from nested case image data", async () => {
    const expected = {
      ...base,
      title: "Case",
      client: "Client",
      summary: "Summary",
      image: {
        url: "https://images.example.invalid/fixture.png",
        width: 640,
        height: 480,
      },
    };
    fetchMock.mockResolvedValueOnce(
      json({
        ...expected,
        image: {
          ...expected.image,
          token: "DO-NOT-EXPOSE",
          draftKey: "fixture-draft",
        },
        privateNote: "DO-NOT-EXPOSE",
      })
    );
    expect(await readPublicCms({ endpoint: "cases", id: base.id })).toEqual(
      expected
    );
  });

  it.each([
    "javascript:alert(1)",
    "data:image/svg+xml,<svg/>",
    "//images.example.invalid/a.png",
    "not-a-url",
  ])("omits disallowed case image URL %s", async url => {
    fetchMock.mockResolvedValueOnce(
      json({
        ...base,
        title: "Case",
        client: "Client",
        summary: "Summary",
        image: { url, width: 640, height: 480 },
      })
    );
    expect(await readPublicCms({ endpoint: "cases", id: base.id })).toEqual({
      ...base,
      title: "Case",
      client: "Client",
      summary: "Summary",
    });
  });
});

describe("published rich HTML sanitization", () => {
  it("preserves editorial content while stripping scripts, event handlers, and unsafe links from projected HTML", async () => {
    const body =
      '<h1 onclick="attack()">Title</h1><script>PRIVATE-SCRIPT-MARKER</script><p onmouseover="attack()">Safe <strong>bold</strong></p><a href="javascript:attack()" onclick="attack()">Unsafe link</a><a href="https://example.invalid/article" target="_blank">Safe link</a><img src="https://images.example.invalid/a.png" onerror="attack()" alt="Fixture"><iframe src="https://example.invalid"></iframe>';
    fetchMock.mockResolvedValueOnce(json(news(undefined, { body })));
    const result = (await readPublicCms({
      endpoint: "news",
      id: base.id,
    })) as NewsItem;
    expect(result.body).toContain("<h2>Title</h2>");
    expect(result.body).toContain("<strong>bold</strong>");
    expect(result.body).toContain(
      '<a href="https://example.invalid/article" target="_blank" rel="noopener noreferrer">Safe link</a>'
    );
    expect(result.body).toContain('src="https://images.example.invalid/a.png"');
    expect(result.body).not.toMatch(
      /<\/?(?:script|iframe|h1)\b|\bon\w+\s*=|javascript:|attack\(|PRIVATE-SCRIPT-MARKER/i
    );
  });

  it.each([
    '<a href="JaVaScRiPt:alert(1)">link</a>',
    '<a href="java&#x73;cript:alert(1)">link</a>',
    '<a href="jav&#x09;ascript:alert(1)">link</a>',
    '<img src="javascript:alert(1)" onerror="alert(1)">',
    '<img src="data:image/svg+xml,test" onload="alert(1)">',
    '<img src="//images.example.invalid/a.png">',
    '<svg onload="alert(1)"><script>alert(1)</script></svg>',
    '<p style="background-image:url(javascript:alert(1));position:fixed" onclick="alert(1)">Safe</p>',
  ])("strips unsafe attributes and active HTML: %s", body => {
    const clean = sanitizeCmsHtml(body);
    expect(clean).not.toMatch(
      /javascript:|alert\(|data:image|src="\/\/|<\/?(?:script|svg)\b|\bon\w+\s*=|background-image|position:/i
    );
  });

  it("preserves permitted relative, HTTPS, mailto, and tel links plus safe inline styles", () => {
    const body =
      '<a href="/news/item">Relative</a><a href="https://example.invalid">HTTPS</a><a href="mailto:fixture@example.invalid">Mail</a><a href="tel:0000000000">Phone</a><p style="color:#123456;text-align:center;position:fixed">Safe</p>';
    const clean = sanitizeCmsHtml(body);
    for (const href of [
      "/news/item",
      "https://example.invalid",
      "mailto:fixture@example.invalid",
      "tel:0000000000",
    ]) {
      expect(clean).toContain(`href="${href}"`);
    }
    expect(clean).toContain("color:#123456");
    expect(clean).toContain("text-align:center");
    expect(clean).not.toContain("position");
  });

  it("normalizes non-string HTML and rejects oversized editorial HTML", () => {
    expect(sanitizeCmsHtml(null)).toBe("");
    expect(sanitizeCmsHtml({ body: "private" })).toBe("");
    expect(() => sanitizeCmsHtml("a".repeat(1_000_001))).toThrow(
      expect.objectContaining({ code: "SERVICE_UNAVAILABLE" })
    );
  });
});

describe("published list pagination", () => {
  it("fetches every published page at offsets 0 and 100, retaining total count and order", async () => {
    const first = Array.from({ length: 100 }, (_, index) =>
      news(`item-${index}`)
    );
    const last = news("item-100");
    fetchMock
      .mockResolvedValueOnce(json(page(first, 101)))
      .mockResolvedValueOnce(json(page([last], 101)));
    const result = await listAllNews();
    expect(result).toEqual({
      contents: [...first, last],
      totalCount: 101,
      offset: 0,
      limit: 101,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [index, offset] of ["0", "100"].entries()) {
      const { url } = request(index);
      expect(url.searchParams.get("offset")).toBe(offset);
      expect(url.searchParams.get("limit")).toBe("100");
      expect(url.searchParams.get("orders")).toBe("-publishedAt");
      expect(url.searchParams.has("draftKey")).toBe(false);
      expect(url.searchParams.has("filters")).toBe(false);
    }
  });

  it("applies category selection consistently across all news pages", async () => {
    fetchMock
      .mockResolvedValueOnce(json(page([news("a")], 2)))
      .mockResolvedValueOnce(json(page([news("b")], 2)));
    expect(
      await readPublicCms({ endpoint: "news", category: "お知らせ", all: true })
    ).toMatchObject({ totalCount: 2, limit: 2 });
    expect(request(0).url.searchParams.get("filters")).toBe(
      "category[equals]お知らせ"
    );
    expect(request(1).url.searchParams.get("filters")).toBe(
      "category[equals]お知らせ"
    );
    expect(request(1).url.searchParams.get("offset")).toBe("1");
  });

  it("does not automatically fetch additional pages for a bounded list", async () => {
    fetchMock.mockResolvedValueOnce(json(page([news()], 200)));
    expect(await readPublicCms({ endpoint: "news", limit: 1 })).toEqual({
      contents: [news()],
      totalCount: 200,
      offset: 0,
      limit: 1,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns a valid empty published collection", async () => {
    fetchMock.mockResolvedValueOnce(json(page([])));
    expect(await listAllPublished("cases")).toEqual({
      contents: [],
      totalCount: 0,
      offset: 0,
      limit: 0,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["media-appearances", "-date"],
    ["job-listings", "-publishedAt"],
    ["cases", null],
    ["interview-topics", null],
  ] as const)(
    "uses endpoint-specific ordering for %s",
    async (endpoint, order) => {
      fetchMock.mockResolvedValueOnce(json(page([])));
      await readPublicCms({ endpoint });
      expect(request().url.searchParams.get("orders")).toBe(order);
    }
  );

  it("rejects a stalled subsequent page instead of returning silently truncated content", async () => {
    fetchMock
      .mockResolvedValueOnce(json(page([news()], 2)))
      .mockResolvedValueOnce(json(page([], 2)));
    await requireUnavailable(readPublicCms({ endpoint: "news", all: true }));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["unpublished item", page([news(undefined, { publishedAt: "" })])],
    ["missing publication timestamp", page([{ id: "draft", title: "Draft" }])],
    ["missing ID", page([news(undefined, { id: "" })])],
    ["null item", page([null])],
    ["non-array contents", { contents: {}, totalCount: 1 }],
    ["negative total count", { contents: [], totalCount: -1 }],
    ["fractional total count", { contents: [], totalCount: 1.5 }],
    ["string total count", { contents: [], totalCount: "1" }],
  ])(
    "fails closed for %s rather than exposing malformed or draft data",
    async (_label, response) => {
      fetchMock.mockResolvedValueOnce(json(response));
      await requireUnavailable(readPublicCms({ endpoint: "news" }));
    }
  );

  it("rejects an unpublished detail instead of returning it as public content", async () => {
    fetchMock.mockResolvedValueOnce(json(news(undefined, { publishedAt: "" })));
    await requireUnavailable(readPublicCms({ endpoint: "news", id: base.id }));
  });
});

describe("genuine not-found versus upstream outages", () => {
  it("returns and caches null only when detail is 404 and the collection probe succeeds", async () => {
    fetchMock
      .mockResolvedValueOnce(json({ message: "Missing article" }, 404))
      .mockResolvedValueOnce(json(page([])));
    expect(await readPublicCms({ endpoint: "news", id: "missing" })).toBeNull();
    expect(request(0).url.pathname).toBe("/api/v1/news/missing");
    expect(request(1).url.pathname).toBe("/api/v1/news");
    expect(request(1).url.searchParams.get("limit")).toBe("1");
    expect(await readPublicCms({ endpoint: "news", id: "missing" })).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([404, 500, 503])(
    "treats detail 404 plus collection %s as an outage, not article absence",
    async status => {
      fetchMock
        .mockResolvedValueOnce(json({}, 404))
        .mockResolvedValueOnce(json({}, status));
      await requireUnavailable(
        readPublicCms({ endpoint: "news", id: "missing" })
      );
      expect(fetchMock).toHaveBeenCalledTimes(2);
    }
  );

  it("treats a list endpoint 404 as unavailable rather than an empty collection", async () => {
    fetchMock.mockResolvedValueOnce(json({}, 404));
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([401, 403, 429, 500, 502, 503])(
    "maps upstream %s to a generic outage without leaking upstream diagnostics",
    async status => {
      fetchMock.mockResolvedValueOnce(
        json({ message: `UPSTREAM-SECRET:${FAKE_KEY}` }, status)
      );
      await requireUnavailable(
        readPublicCms({ endpoint: "news", id: base.id })
      );
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  );

  it("does not cache an outage and can recover immediately with a valid response", async () => {
    fetchMock
      .mockResolvedValueOnce(json({}, 503))
      .mockResolvedValueOnce(json(page()));
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      totalCount: 1,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("maps transport failures to generic unavailable and does not expose fake credentials", async () => {
    fetchMock.mockRejectedValueOnce(new Error(`Transport failed: ${FAKE_KEY}`));
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
  });

  it.each(["{broken-json", "null", "[]", '"string"'])(
    "rejects malformed response body %s",
    async body => {
      fetchMock.mockResolvedValueOnce(new Response(body));
      await requireUnavailable(readPublicCms({ endpoint: "news" }));
    }
  );

  it("rejects a successful response without a body", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null));
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
  });

  it("rejects missing server credentials without attempting fetch", async () => {
    vi.stubEnv("VITE_MICROCMS_API_KEY", "");
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid service domain without attempting fetch", async () => {
    vi.stubEnv("MICROCMS_SERVICE_DOMAIN", "example.invalid/path");
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("read deadlines and payload bounds", () => {
  it("aborts a stalled fetch at the five-second deadline and allows a subsequent retry", async () => {
    fetchMock.mockImplementationOnce(
      (_url: unknown, init: RequestInit) =>
        new Promise((_resolve, reject) => {
          init.signal!.addEventListener(
            "abort",
            () => reject(new Error("Mock fetch aborted")),
            { once: true }
          );
        })
    );
    const asserted = requireUnavailable(readPublicCms({ endpoint: "news" }));
    const { init } = request();
    await vi.advanceTimersByTimeAsync(4_999);
    expect(init.signal!.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await asserted;
    expect(init.signal!.aborted).toBe(true);
    fetchMock.mockResolvedValueOnce(json(page()));
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      totalCount: 1,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("keeps the abort deadline active while reading a stalled response body", async () => {
    fetchMock.mockImplementationOnce((_url: unknown, init: RequestInit) => {
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('{"contents":['));
          init.signal!.addEventListener(
            "abort",
            () => controller.error(new Error("Mock body aborted")),
            { once: true }
          );
        },
      });
      return Promise.resolve(new Response(stream));
    });
    const asserted = requireUnavailable(readPublicCms({ endpoint: "news" }));
    await vi.advanceTimersByTimeAsync(5_000);
    await asserted;
    expect(request().init.signal!.aborted).toBe(true);
  });

  it("rejects payloads above four MiB and cancels the mocked stream", async () => {
    const cancel = vi.fn();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(4 * 1024 * 1024 + 1));
      },
      cancel,
    });
    fetchMock.mockResolvedValueOnce(new Response(stream));
    await requireUnavailable(readPublicCms({ endpoint: "news" }));
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it("enforces the twenty-second overall pagination deadline instead of returning partial content", async () => {
    fetchMock.mockImplementation(
      () =>
        new Promise(resolve => {
          setTimeout(
            () =>
              resolve(
                json(page([news(`item-${fetchMock.mock.calls.length}`)], 6))
              ),
            4_000
          );
        })
    );
    const asserted = requireUnavailable(
      readPublicCms({ endpoint: "news", all: true })
    );
    await vi.advanceTimersByTimeAsync(20_000);
    await asserted;
    expect(fetchMock).toHaveBeenCalledTimes(5);
    expect(Date.now()).toBe(NOW + 20_000);
  });
});

describe("public CMS cache freshness and isolation", () => {
  it("serves cached data below five seconds and refetches exactly at TTL expiry", async () => {
    fetchMock
      .mockResolvedValueOnce(json(page([news("old")])))
      .mockResolvedValueOnce(json(page([news("new")])));
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      contents: [{ id: "old" }],
    });
    await vi.advanceTimersByTimeAsync(4_999);
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      contents: [{ id: "old" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      contents: [{ id: "new" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("starts cache TTL when the read starts, not when the upstream response finishes", async () => {
    fetchMock
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            setTimeout(() => resolve(json(page([news("old")]))), 4_000);
          })
      )
      .mockResolvedValueOnce(json(page([news("new")])));
    const initial = readPublicCms({ endpoint: "news" });
    await vi.advanceTimersByTimeAsync(4_000);
    await initial;
    await vi.advanceTimersByTimeAsync(999);
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      contents: [{ id: "old" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(await readPublicCms({ endpoint: "news" })).toMatchObject({
      contents: [{ id: "new" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not cache a multi-page response that has already consumed its freshness window", async () => {
    fetchMock
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            setTimeout(() => resolve(json(page([news("a")], 2))), 4_000);
          })
      )
      .mockImplementationOnce(
        () =>
          new Promise(resolve => {
            setTimeout(() => resolve(json(page([news("b")], 2))), 4_000);
          })
      )
      .mockResolvedValueOnce(json(page([news("fresh")])));
    const initial = readPublicCms({ endpoint: "news", all: true });
    await vi.advanceTimersByTimeAsync(8_000);
    expect(await initial).toMatchObject({ totalCount: 2 });
    expect(await readPublicCms({ endpoint: "news", all: true })).toMatchObject({
      contents: [{ id: "fresh" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("returns defensive copies so caller mutation cannot corrupt cached DTOs", async () => {
    fetchMock.mockResolvedValueOnce(json(page()));
    const first = (await readPublicCms({
      endpoint: "news",
    })) as MicroCMSListResponse<NewsItem>;
    first.contents[0].title = "Caller mutation";
    first.contents.push(news("caller-added"));
    first.totalCount = 99;
    expect(await readPublicCms({ endpoint: "news" })).toEqual({
      contents: [news()],
      totalCount: 1,
      offset: 0,
      limit: 10,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("coalesces identical in-flight reads while returning independent DTO copies", async () => {
    let resolve!: (value: Response) => void;
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<Response>(done => {
          resolve = done;
        })
    );
    const first = readPublicCms({ endpoint: "news" });
    const second = readPublicCms({ endpoint: "news", limit: 10, all: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    resolve(json(page()));
    const [a, b] = (await Promise.all([
      first,
      second,
    ])) as MicroCMSListResponse<NewsItem>[];
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
    expect(a.contents[0]).not.toBe(b.contents[0]);
    a.contents[0].title = "Mutation";
    expect(b.contents[0].title).toBe("Published fixture");
  });

  it("separates endpoint, detail ID, category, limit, and all flags in cache keys", async () => {
    const inputs: CmsInput[] = [
      { endpoint: "news" },
      { endpoint: "news", limit: 1 },
      { endpoint: "news", category: "A" },
      { endpoint: "news", category: "B" },
      { endpoint: "news", all: true },
      { endpoint: "cases" },
      { endpoint: "news", id: "detail-a" },
      { endpoint: "news", id: "detail-b" },
    ];
    for (const input of inputs) {
      fetchMock.mockResolvedValueOnce(
        json(input.id ? news(input.id) : page([]))
      );
      await readPublicCms(input);
    }
    expect(fetchMock).toHaveBeenCalledTimes(inputs.length);
    for (const input of inputs) await readPublicCms(input);
    expect(fetchMock).toHaveBeenCalledTimes(inputs.length);
  });

  it("expires cached not-found results so a newly published detail can appear", async () => {
    fetchMock
      .mockResolvedValueOnce(json({}, 404))
      .mockResolvedValueOnce(json(page([])))
      .mockResolvedValueOnce(json(news("new-article")));
    expect(
      await readPublicCms({ endpoint: "news", id: "new-article" })
    ).toBeNull();
    await vi.advanceTimersByTimeAsync(5_000);
    expect(
      await readPublicCms({ endpoint: "news", id: "new-article" })
    ).toEqual(news("new-article"));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

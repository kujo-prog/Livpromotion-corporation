import { describe, expect, it, vi, afterEach } from "vitest";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetModules(); });
describe("CMS absence classification", () => {
  it("rejects a malformed collection probe rather than inventing an article 404", async () => {
    vi.stubEnv("VITE_MICROCMS_API_KEY", "mock-only-key");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response("", { status: 404 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "unexpected" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const { readPublicCms } = await import("./publicCms");
    await expect(readPublicCms({ endpoint: "news", id: "missing" })).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

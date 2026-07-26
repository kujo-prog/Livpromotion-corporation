import { describe, expect, it } from "vitest";

/**
 * microCMS API接続テスト
 * 全5エンドポイントが正常に応答することを確認する
 */
const SERVICE_DOMAIN = process.env.VITE_MICROCMS_SERVICE_DOMAIN || "livpromotion";
const API_KEY = process.env.VITE_MICROCMS_API_KEY || "";
const BASE_URL = `https://${SERVICE_DOMAIN}.microcms.io/api/v1`;

async function fetchEndpoint(endpoint: string) {
  const res = await fetch(`${BASE_URL}/${endpoint}?limit=1`, {
    headers: { "X-MICROCMS-API-KEY": API_KEY },
  });
  return { status: res.status, data: await res.json() };
}

describe("microCMS API接続テスト", () => {
  it("newsエンドポイントが200を返す", async () => {
    const { status, data } = await fetchEndpoint("news");
    expect(status).toBe(200);
    expect(data).toHaveProperty("contents");
    expect(data).toHaveProperty("totalCount");
  });

  it("media-appearancesエンドポイントが200を返す", async () => {
    const { status, data } = await fetchEndpoint("media-appearances");
    expect(status).toBe(200);
    expect(data).toHaveProperty("contents");
  });

  it("interview-topicsエンドポイントが200を返す", async () => {
    const { status, data } = await fetchEndpoint("interview-topics");
    expect(status).toBe(200);
    expect(data).toHaveProperty("contents");
  });

  it("expert-contentsエンドポイントが200を返す", async () => {
    const { status, data } = await fetchEndpoint("expert-contents");
    expect(status).toBe(200);
    expect(data).toHaveProperty("contents");
  });

  it("casesエンドポイントが200を返す", async () => {
    const { status, data } = await fetchEndpoint("cases");
    expect(status).toBe(200);
    expect(data).toHaveProperty("contents");
  });
});

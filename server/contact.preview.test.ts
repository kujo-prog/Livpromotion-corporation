import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { inferRouterInputs } from "@trpc/server";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const previewMocks = vi.hoisted(() => ({
  send: vi.fn(),
  resendConstructor: vi.fn(),
}));

// Never instantiate the real SDK or use a real API key in preview tests.
vi.mock("resend", () => ({
  Resend: class MockResend {
    emails = { send: previewMocks.send };

    constructor(apiKey: string) {
      previewMocks.resendConstructor(apiKey);
    }
  },
}));

vi.mock("./_core/env", () => ({
  ENV: {
    appId: "preview-app",
    cookieSecret: "preview-only-not-a-secret",
    databaseUrl: "",
    oAuthServerUrl: "",
    ownerOpenId: "",
    isProduction: false,
    forgeApiUrl: "",
    forgeApiKey: "",
    resendApiKey: "preview-only-not-a-real-api-key",
  },
}));

const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);
type ContactInput = inferRouterInputs<typeof appRouter>["contact"]["submit"];

// Characterize the existing API only: these unknown fields are stripped by
// its schema. Their acceptance is not evidence of server-side spam protection.
// No phone, honeypot, or elapsed-time requirement is introduced by these tests.
type PreviewContactInput = ContactInput & {
  website: string;
  startedAt: number;
};

function validInput(): PreviewContactInput {
  return {
    name: "プレビューテスト担当",
    company: "Preview Test Company",
    email: "contact-preview@example.invalid",
    tel: "090-0000-0000",
    type: "service",
    message: "This is a mocked preview test, not a real inquiry.\nSecond line.",
    website: "",
    startedAt: NOW - 5_000,
  };
}

function createCaller() {
  const ctx: TrpcContext = {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
  return appRouter.createCaller(ctx);
}

// Capture rejections before inspecting effects, so a regression reports the
// attempted email delivery and does not leave an unhandled rejection.
async function outcome(input: unknown) {
  return createCaller()
    .contact.submit(input as ContactInput)
    .then(
      value => ({ value, error: undefined }),
      (error: unknown) => ({ value: undefined, error })
    );
}

let blockedFetch: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();
  previewMocks.send.mockReset();
  previewMocks.send.mockResolvedValue({
    data: { id: "preview-mocked-email" },
    error: null,
  });
  vi.spyOn(Date, "now").mockReturnValue(NOW);
  blockedFetch = vi.fn(() => {
    throw new Error("External requests are forbidden in contact preview tests");
  });
  vi.stubGlobal("fetch", blockedFetch);
});

afterEach(() => {
  try {
    expect(blockedFetch).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});

describe("contact.submit — mock-only preview", () => {
  it("returns success and sends exactly one auto reply and one admin notification through mocks", async () => {
    const input = validInput();
    const result = await createCaller().contact.submit(input);

    expect(result).toEqual({ success: true });
    expect(previewMocks.resendConstructor).toHaveBeenCalledTimes(1);
    expect(previewMocks.resendConstructor).toHaveBeenCalledWith(
      "preview-only-not-a-real-api-key"
    );
    expect(previewMocks.send).toHaveBeenCalledTimes(2);
    expect(previewMocks.send).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        from: "リブプロモーション株式会社 <noreply@livpromotion.com>",
        to: [input.email],
        subject: "【リブプロモーション】お問い合わせを受け付けました",
        html: expect.stringContaining(input.name),
      })
    );
    expect(previewMocks.send).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        from: "お問い合わせフォーム <noreply@livpromotion.com>",
        to: ["kanribu@livpromotion.com"],
        subject: `【新着お問い合わせ】${input.name} 様より（サービスについて）`,
        html: expect.stringContaining(input.email),
      })
    );
    for (const [email] of previewMocks.send.mock.calls) {
      expect(email.html).toContain(input.company);
      expect(email.html).toContain(input.tel);
      expect(email.html).toContain(input.message);
      expect(email.html).toContain("サービスについて");
    }
  });

  it("allows an omitted optional company with a supplied phone", async () => {
    const { company: _company, ...input } = validInput();
    expect(await createCaller().contact.submit(input)).toEqual({
      success: true,
    });
    expect(previewMocks.send).toHaveBeenCalledTimes(2);
    for (const [email] of previewMocks.send.mock.calls) {
      expect(email.html).toContain("（未入力）");
      expect(email.html).toContain(input.tel);
    }
  });

  it.each([
    ["invalid email", { email: "not-an-email" }],
    ["empty email", { email: "" }],
    ["empty name", { name: "" }],
    ["empty inquiry type", { type: "" }],
    ["empty message", { message: "" }],
  ])(
    "rejects %s before constructing Resend or sending any email",
    async (_label, patch) => {
      const result = await outcome({ ...validInput(), ...patch });

      expect(previewMocks.send).not.toHaveBeenCalled();
      expect(previewMocks.resendConstructor).not.toHaveBeenCalled();
      expect(result.error).toMatchObject({ code: "BAD_REQUEST" });
      expect(result.value).toBeUndefined();
    }
  );

  // The current API makes tel optional and accepts empty/whitespace strings.
  // These are compatibility expectations, not proposed validation policies.
  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["whitespace-only", "   "],
  ])(
    "accepts a %s optional phone and performs exactly two mocked sends",
    async (_label, tel) => {
      const input: Record<string, unknown> = { ...validInput(), tel };
      if (tel === undefined) delete input.tel;
      const result = await outcome(input);

      expect(result.value).toEqual({ success: true });
      expect(result.error).toBeUndefined();
      expect(previewMocks.resendConstructor).toHaveBeenCalledTimes(1);
      expect(previewMocks.send).toHaveBeenCalledTimes(2);
      for (const [email] of previewMocks.send.mock.calls) {
        expect(email.html).toContain(tel || "（未入力）");
      }
    }
  );

  it("ignores an unknown populated website field and performs exactly two mocked sends", async () => {
    const website = "https://bot.example.invalid";
    const result = await outcome({ ...validInput(), website });

    expect(result.value).toEqual({ success: true });
    expect(result.error).toBeUndefined();
    expect(previewMocks.resendConstructor).toHaveBeenCalledTimes(1);
    expect(previewMocks.send).toHaveBeenCalledTimes(2);
    for (const [email] of previewMocks.send.mock.calls) {
      expect(JSON.stringify(email)).not.toContain(website);
    }
  });

  it.each([
    ["zero elapsed time", NOW],
    ["less than three seconds", NOW - 2_999],
    ["a future start time", NOW + 1_000],
  ])(
    "ignores unknown startedAt at %s and performs exactly two mocked sends",
    async (_label, startedAt) => {
      const result = await outcome({ ...validInput(), startedAt });

      expect(result.value).toEqual({ success: true });
      expect(result.error).toBeUndefined();
      expect(previewMocks.resendConstructor).toHaveBeenCalledTimes(1);
      expect(previewMocks.send).toHaveBeenCalledTimes(2);
      for (const [email] of previewMocks.send.mock.calls) {
        expect(email).not.toHaveProperty("startedAt");
        expect(JSON.stringify(email)).not.toContain(String(startedAt));
      }
    }
  );

  it("accepts a valid inquiry with an ignored startedAt at the three-second boundary", async () => {
    expect(
      await createCaller().contact.submit({
        ...validInput(),
        startedAt: NOW - 3_000,
      })
    ).toEqual({ success: true });
    expect(previewMocks.send).toHaveBeenCalledTimes(2);
  });
});

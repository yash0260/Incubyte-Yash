import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { server } from "../test/server";

describe("apiRequest", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("attaches the saved JWT to requests", async () => {
    const { apiRequest, setToken } = await import("./api");
    setToken("test-token");
    server.use(
      http.get("/api/events", ({ request }) => {
        expect(request.headers.get("authorization")).toBe("Bearer test-token");
        return HttpResponse.json([]);
      }),
    );

    await expect(apiRequest("/events")).resolves.toEqual([]);
  });

  it("preserves server error codes and invokes the unauthorized handler", async () => {
    const { ApiError, apiRequest, onUnauthorized } = await import("./api");
    const onExpired = vi.fn();
    onUnauthorized(onExpired);
    server.use(
      http.get("/api/private", () =>
        HttpResponse.json(
          { error: { code: "TOKEN_EXPIRED", message: "Session expired." } },
          { status: 401 },
        ),
      ),
    );

    await expect(apiRequest("/private")).rejects.toMatchObject<ApiError>({
      code: "TOKEN_EXPIRED",
      message: "Session expired.",
      status: 401,
    });
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it("surfaces a network failure without pretending it is a server error", async () => {
    const { apiRequest } = await import("./api");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Offline")));

    await expect(apiRequest("/events")).rejects.toThrow("Offline");
  });
});

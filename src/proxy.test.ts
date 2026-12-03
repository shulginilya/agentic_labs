import { AsyncLocalStorage } from "node:async_hooks";
import { type NextFetchEvent, NextRequest } from "next/server";
import type { Session } from "next-auth";
import type { NextAuthRequest } from "next-auth";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

// Mirrors Auth.js with a lazy (function) config: `auth(handler)` resolves to a
// wrapper that sets `req.auth` and then calls the handler.
let currentSession: Session | null = null;
vi.mock("@/auth", () => ({
  auth: async (handler: (req: NextAuthRequest) => Response) => async (req: NextAuthRequest) => {
    req.auth = currentSession;
    return handler(req);
  },
}));

const { config, handleProxy, proxy } = await import("./proxy");

function request(url: string, user: Partial<Session["user"]> | null): NextAuthRequest {
  const req = new NextRequest(url) as NextAuthRequest;
  req.auth = user ? ({ user, expires: "2099-01-01T00:00:00.000Z" } as Session) : null;
  return req;
}

describe("handleProxy", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("redirects a signed-out visitor to /sign-in and keeps where they were going", () => {
    const res = handleProxy(request("http://app.test/agents?tab=1", null));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://app.test/sign-in?callbackUrl=%2Fagents%3Ftab%3D1",
    );
  });

  it("adds no callbackUrl when the visitor was going to the home page", () => {
    const res = handleProxy(request("http://app.test/", null));
    expect(res.headers.get("location")).toBe("http://app.test/sign-in");
  });

  it("redirects a signed-in user whose login is no longer allowlisted", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "octocat");
    const res = handleProxy(request("http://app.test/chat", { login: "mallory" }));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://app.test/sign-in?callbackUrl=%2Fchat");
  });

  it("redirects a session without a login", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "octocat");
    const res = handleProxy(request("http://app.test/", { login: null }));
    expect(res.status).toBe(307);
  });

  it("lets an allowlisted user through, matching the login case-insensitively", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "octocat");
    const res = handleProxy(request("http://app.test/agents", { login: "OctoCat" }));
    expect(res.headers.get("location")).toBeNull();
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});

describe("proxy matcher", () => {
  let matches: (url: string) => boolean;

  beforeAll(async () => {
    // Next's matcher helper expects the runtime's AsyncLocalStorage global.
    (globalThis as { AsyncLocalStorage?: unknown }).AsyncLocalStorage ??= AsyncLocalStorage;
    const { unstable_doesMiddlewareMatch } = await import("next/experimental/testing/server");
    matches = (url) => unstable_doesMiddlewareMatch({ config, url });
  });

  it.each(["/", "/agents", "/agents/new", "/chat", "/chat?x=1"])("guards %s", (path) => {
    expect(matches(path)).toBe(true);
  });

  it.each([
    "/sign-in",
    "/sign-in?error=AccessDenied",
    "/api/health",
    "/api/auth/callback/github",
    "/api/auth/session",
    "/eve/v1/session",
    "/eve/v1/health",
    "/_next/static/chunks/main.js",
    "/favicon.ico",
  ])("leaves %s public", (path) => {
    expect(matches(path)).toBe(false);
  });
});

describe("proxy", () => {
  it("runs the request through Auth.js and then handleProxy", async () => {
    currentSession = null;
    const res = await proxy(new NextRequest("http://app.test/agents"), {} as NextFetchEvent);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://app.test/sign-in?callbackUrl=%2Fagents");
  });
});

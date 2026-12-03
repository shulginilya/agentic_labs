import { describe, expect, it, vi } from "vitest";
import { createAppSessionAuth, type SessionUser } from "./eve-auth";

const NOW = new Date("2026-12-03T12:00:00Z");
const valid: SessionUser = {
  userId: "user-1",
  login: "octocat",
  name: "The Octocat",
  expires: new Date("2026-12-10T00:00:00Z"),
};

function request(cookie?: string): Request {
  return new Request("http://localhost:3000/eve/v1/session", {
    method: "POST",
    headers: cookie ? { cookie } : {},
  });
}

function setup(user: SessionUser | null, allowlist = "octocat") {
  const lookup = vi.fn(async (token: string) => (token ? user : null));
  const auth = createAppSessionAuth({
    lookupSession: lookup,
    allowlist: () => allowlist,
    now: () => NOW,
  });
  return { auth, lookup };
}

describe("createAppSessionAuth", () => {
  it("accepts an allowlisted user with a live Auth.js session", async () => {
    const { auth, lookup } = setup(valid);
    const result = await auth(request("other=1; authjs.session-token=tok-123"));
    expect(lookup).toHaveBeenCalledWith("tok-123");
    expect(result).toEqual({
      authenticator: "authjs",
      principalId: "user-1",
      principalType: "user",
      attributes: { login: "octocat", name: "The Octocat" },
    });
  });

  it("reads the __Secure- cookie used over HTTPS", async () => {
    const { auth, lookup } = setup(valid);
    await auth(request("__Secure-authjs.session-token=tok-secure"));
    expect(lookup).toHaveBeenCalledWith("tok-secure");
  });

  it("skips a request without a session cookie", async () => {
    const { auth, lookup } = setup(valid);
    expect(await auth(request())).toBeNull();
    expect(await auth(request("theme=dark"))).toBeNull();
    expect(lookup).not.toHaveBeenCalled();
  });

  it("skips an unknown session token", async () => {
    const { auth } = setup(null);
    expect(await auth(request("authjs.session-token=nope"))).toBeNull();
  });

  it("skips an expired session", async () => {
    const { auth } = setup({
      ...valid,
      expires: new Date("2026-12-01T00:00:00Z"),
    });
    expect(await auth(request("authjs.session-token=tok-123"))).toBeNull();
  });

  it("skips a user who is no longer on the allowlist", async () => {
    const { auth } = setup(valid, "someone-else");
    expect(await auth(request("authjs.session-token=tok-123"))).toBeNull();
  });

  it("skips a user without a GitHub login", async () => {
    const { auth } = setup({ ...valid, login: null });
    expect(await auth(request("authjs.session-token=tok-123"))).toBeNull();
  });

  it("skips a cookie with malformed percent-encoding instead of throwing", async () => {
    const { auth, lookup } = setup(valid);
    expect(await auth(request("authjs.session-token=%E0%A4%A"))).toBeNull();
    expect(lookup).not.toHaveBeenCalled();
  });

  it("refuses a session at the exact instant it expires", async () => {
    const { auth } = setup({ ...valid, expires: NOW });
    expect(await auth(request("authjs.session-token=tok-123"))).toBeNull();
  });

  it("reads the allowlist on every request, so removing a login applies at once", async () => {
    let allowlist = "octocat";
    const auth = createAppSessionAuth({
      lookupSession: async () => valid,
      allowlist: () => allowlist,
      now: () => NOW,
    });
    expect(await auth(request("authjs.session-token=tok-123"))).not.toBeNull();
    allowlist = "someone-else";
    expect(await auth(request("authjs.session-token=tok-123"))).toBeNull();
  });
});

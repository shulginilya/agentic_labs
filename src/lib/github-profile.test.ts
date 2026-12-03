import { afterEach, describe, expect, it, vi } from "vitest";
import { profileFields, signInAllowed } from "./github-profile";

describe("signInAllowed", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("admits an allowlisted GitHub login, case-insensitively", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "octocat");
    expect(signInAllowed({ login: "OctoCat" })).toBe(true);
  });

  it("checks the login, never the display name", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "octocat");
    expect(signInAllowed({ login: "mallory", name: "octocat" })).toBe(false);
  });

  it("refuses a profile without a login, or no profile at all", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "octocat");
    expect(signInAllowed({})).toBe(false);
    expect(signInAllowed({ login: 42 })).toBe(false);
    expect(signInAllowed(undefined)).toBe(false);
  });

  it("refuses everyone when the allowlist is unset", () => {
    vi.stubEnv("AUTH_ALLOWED_GITHUB_LOGINS", "");
    expect(signInAllowed({ login: "octocat" })).toBe(false);
  });
});

describe("profileFields", () => {
  it("maps the current GitHub login, name and avatar", () => {
    expect(
      profileFields({ login: "alice2", name: "Alice", avatar_url: "https://avatars.test/a" }),
    ).toEqual({ login: "alice2", name: "Alice", image: "https://avatars.test/a" });
  });

  it("falls back to the login when there is no display name", () => {
    expect(profileFields({ login: "alice2", name: null })).toEqual({
      login: "alice2",
      name: "alice2",
      image: null,
    });
  });

  it("returns null when the profile carries no login", () => {
    expect(profileFields({ name: "Alice" })).toBeNull();
    expect(profileFields(undefined)).toBeNull();
  });
});

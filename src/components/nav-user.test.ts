import { describe, expect, it, vi } from "vitest";

vi.mock("@/auth", () => ({ auth: vi.fn(), signOut: vi.fn() }));

const { initials } = await import("./nav-user");

describe("initials", () => {
  it("uses the first and last word", () => {
    expect(initials("Ada Byron Lovelace")).toBe("AL");
  });

  it("uses two letters of a single word", () => {
    expect(initials("octocat")).toBe("OC");
  });

  it("falls back to ? for a blank name", () => {
    expect(initials("   ")).toBe("?");
  });
});

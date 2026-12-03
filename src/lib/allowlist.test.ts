import { describe, expect, it } from "vitest";
import { isAllowed, parseAllowlist } from "./allowlist";

describe("parseAllowlist", () => {
  it("splits a comma-separated list, trims and lower-cases entries", () => {
    expect(parseAllowlist(" Octocat, foo ,BAR")).toEqual(["octocat", "foo", "bar"]);
  });

  it("returns an empty list for an empty or unset value", () => {
    expect(parseAllowlist("")).toEqual([]);
    expect(parseAllowlist("  , ,")).toEqual([]);
    expect(parseAllowlist(undefined)).toEqual([]);
  });
});

describe("isAllowed", () => {
  it("allows a login that is on the list", () => {
    expect(isAllowed("octocat", "octocat,foo")).toBe(true);
  });

  it("matches case-insensitively", () => {
    expect(isAllowed("OctoCat", "octocat")).toBe(true);
    expect(isAllowed("octocat", "OCTOCAT")).toBe(true);
  });

  it("refuses a login that is not on the list", () => {
    expect(isAllowed("mallory", "octocat,foo")).toBe(false);
  });

  it("refuses everyone when the list is empty or unset", () => {
    expect(isAllowed("octocat", "")).toBe(false);
    expect(isAllowed("octocat", undefined)).toBe(false);
  });

  it("refuses a missing or blank login", () => {
    expect(isAllowed(undefined, "octocat")).toBe(false);
    expect(isAllowed(null, "octocat")).toBe(false);
    expect(isAllowed("  ", "octocat")).toBe(false);
  });
});

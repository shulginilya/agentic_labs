import { describe, expect, it } from "vitest";
import { isActivePath } from "./nav-main";

describe("isActivePath", () => {
  it("marks Overview active only on the root path", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/agents", "/")).toBe(false);
  });

  it("marks a section active on its path and its sub-paths", () => {
    expect(isActivePath("/agents", "/agents")).toBe(true);
    expect(isActivePath("/agents/new", "/agents")).toBe(true);
  });

  it("does not match a path that only shares a prefix", () => {
    expect(isActivePath("/agentsfoo", "/agents")).toBe(false);
  });
});

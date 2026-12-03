import { describe, expect, it } from "vitest";
import { canSend } from "./can-send";

describe("canSend", () => {
  it("allows non-blank text", () => {
    expect(canSend("hello", "idle")).toBe(true);
  });

  it("allows steering while the agent is busy", () => {
    expect(canSend("actually, shorter", "busy")).toBe(true);
  });

  it("refuses empty and whitespace-only text", () => {
    expect(canSend("", "idle")).toBe(false);
    expect(canSend("  \n\t", "idle")).toBe(false);
  });

  it("refuses while resuming", () => {
    expect(canSend("hello", "resuming")).toBe(false);
  });
});

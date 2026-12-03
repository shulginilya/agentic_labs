import { describe, expect, it } from "vitest";
import { safeCallbackUrl } from "./safe-callback";

describe("safeCallbackUrl", () => {
  it("keeps a relative path with its query", () => {
    expect(safeCallbackUrl("/agents?tab=all")).toBe("/agents?tab=all");
  });

  it("falls back to / when missing", () => {
    expect(safeCallbackUrl(undefined)).toBe("/");
    expect(safeCallbackUrl("")).toBe("/");
  });

  it("refuses absolute and protocol-relative URLs", () => {
    expect(safeCallbackUrl("https://evil.example")).toBe("/");
    expect(safeCallbackUrl("//evil.example")).toBe("/");
    expect(safeCallbackUrl("/\\evil.example")).toBe("/");
  });

  it("uses the first value of a repeated parameter", () => {
    expect(safeCallbackUrl(["/chat", "/agents"])).toBe("/chat");
  });
});

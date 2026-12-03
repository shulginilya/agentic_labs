import { describe, expect, it } from "vitest";
import { checkHealth } from "./health";

describe("checkHealth", () => {
  it("reports ok with 200 when the database answers", async () => {
    const result = await checkHealth(async () => {});
    expect(result).toEqual({
      httpStatus: 200,
      body: { status: "ok", db: "ok" },
    });
  });

  it("reports an error with 503 when the database check throws", async () => {
    const result = await checkHealth(async () => {
      throw new Error("connection refused");
    });
    expect(result).toEqual({
      httpStatus: 503,
      body: { status: "error", db: "error" },
    });
  });

  it("reports an error with 503 when the database check does not answer in time", async () => {
    const started = Date.now();
    const result = await checkHealth(() => new Promise<void>(() => {}), {
      timeoutMs: 50,
    });
    expect(result).toEqual({
      httpStatus: 503,
      body: { status: "error", db: "error" },
    });
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

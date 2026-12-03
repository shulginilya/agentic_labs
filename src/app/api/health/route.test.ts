import { beforeEach, describe, expect, it, vi } from "vitest";

let databaseDown = false;
vi.mock("@/db", () => ({
  getDb: () => ({
    execute: async () => {
      if (databaseDown) throw new Error("connection refused");
      return [];
    },
  }),
}));

const { GET } = await import("./route");

describe("GET /api/health", () => {
  beforeEach(() => {
    databaseDown = false;
  });

  it("returns 200 ok when the database answers", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", db: "ok" });
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("returns 503 with db error when the database is down", async () => {
    databaseDown = true;
    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ status: "error", db: "error" });
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});

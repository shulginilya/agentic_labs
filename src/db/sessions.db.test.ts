import { inArray } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getDb } from "./index";
import { sessions, users } from "./schema";
import { findSessionUser } from "./sessions";
import { updateUserProfile } from "./users";

// Runs against the docker-compose Postgres: `pnpm test:db`.
const suffix = crypto.randomUUID();
const userA = { id: `test-a-${suffix}`, name: "Alice", login: "alice" };
const userB = { id: `test-b-${suffix}`, name: null, login: "bob" };
const tokenA = `tok-a-${suffix}`;
const tokenB = `tok-b-${suffix}`;
const expires = new Date(Date.now() + 86_400_000);

beforeAll(async () => {
  await getDb().insert(users).values([userA, userB]);
  await getDb()
    .insert(sessions)
    .values([
      { sessionToken: tokenA, userId: userA.id, expires },
      { sessionToken: tokenB, userId: userB.id, expires },
    ]);
});

afterAll(async () => {
  await getDb()
    .delete(users)
    .where(inArray(users.id, [userA.id, userB.id]));
});

describe("findSessionUser", () => {
  it("returns the user that owns the session token", async () => {
    const found = await findSessionUser(tokenA);
    expect(found).toMatchObject({ userId: userA.id, login: "alice", name: "Alice" });
    expect(found?.expires).toBeInstanceOf(Date);
    expect(found?.expires.getTime()).toBe(expires.getTime());
  });

  it("does not return another user's session", async () => {
    expect(await findSessionUser(tokenB)).toMatchObject({ userId: userB.id, login: "bob" });
  });

  it("returns null for an unknown token", async () => {
    expect(await findSessionUser(`missing-${suffix}`)).toBeNull();
  });
});

describe("updateUserProfile", () => {
  it("replaces the stored login, so a GitHub rename is picked up", async () => {
    await updateUserProfile(userA.id, { login: "alice2", name: "Alice", image: null });
    expect(await findSessionUser(tokenA)).toMatchObject({ userId: userA.id, login: "alice2" });
    expect(await findSessionUser(tokenB)).toMatchObject({ login: "bob" });
  });
});

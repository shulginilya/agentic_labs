import { eq } from "drizzle-orm";
import type { SessionUser } from "../lib/eve-auth";
import { getDb } from "./index";
import { sessions, users } from "./schema";

/** Finds an Auth.js session by its token, joined with the user's login. */
export async function findSessionUser(sessionToken: string): Promise<SessionUser | null> {
  const [row] = await getDb()
    .select({
      userId: users.id,
      login: users.login,
      name: users.name,
      expires: sessions.expires,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(eq(sessions.sessionToken, sessionToken))
    .limit(1);
  return row ?? null;
}

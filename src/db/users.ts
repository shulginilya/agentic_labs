import { eq } from "drizzle-orm";
import type { ProfileFields } from "../lib/github-profile";
import { getDb } from "./index";
import { users } from "./schema";

/** Overwrites a user's GitHub login, name and avatar with the current profile. */
export async function updateUserProfile(userId: string, fields: ProfileFields): Promise<void> {
  await getDb().update(users).set(fields).where(eq(users.id, userId));
}

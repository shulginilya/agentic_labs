import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { checkHealth } from "@/lib/health";

/** Liveness and database check. Public: the proxy lets it through without a session. */
export async function GET() {
  const { httpStatus, body } = await checkHealth(async () => {
    await getDb().execute(sql`select 1`);
  });
  return Response.json(body, {
    status: httpStatus,
    headers: { "cache-control": "no-store" },
  });
}

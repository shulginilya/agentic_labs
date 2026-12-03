export type HealthBody = { status: "ok" | "error"; db: "ok" | "error" };
export type HealthResult = { httpStatus: 200 | 503; body: HealthBody };

const DEFAULT_TIMEOUT_MS = 3000;

/**
 * Runs the database ping and turns its outcome into the `/api/health`
 * response. A ping that throws or takes longer than `timeoutMs` counts as down,
 * so the endpoint never hangs on a dead connection.
 */
export async function checkHealth(
  pingDb: () => Promise<void>,
  { timeoutMs = DEFAULT_TIMEOUT_MS }: { timeoutMs?: number } = {},
): Promise<HealthResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("database ping timed out")), timeoutMs);
  });

  try {
    await Promise.race([pingDb(), timeout]);
    return { httpStatus: 200, body: { status: "ok", db: "ok" } };
  } catch {
    return { httpStatus: 503, body: { status: "error", db: "error" } };
  } finally {
    clearTimeout(timer);
  }
}

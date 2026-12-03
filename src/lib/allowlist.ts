/**
 * GitHub logins allowed to use the app, from a comma-separated env value
 * such as `AUTH_ALLOWED_GITHUB_LOGINS="octocat, someone-else"`.
 * Logins are compared case-insensitively, because GitHub treats them that way.
 */
export function parseAllowlist(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);
}

/** An empty or unset allowlist admits nobody: the app fails closed. */
export function isAllowed(login: string | null | undefined, raw: string | undefined): boolean {
  const normalized = login?.trim().toLowerCase();
  if (!normalized) return false;
  return parseAllowlist(raw).includes(normalized);
}

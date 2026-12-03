import type { AuthFn } from "eve/channels/auth";
import { isAllowed } from "./allowlist";

/** The Auth.js database-session cookie, over HTTP and over HTTPS. */
export const SESSION_COOKIE_NAMES = [
  "__Secure-authjs.session-token",
  "authjs.session-token",
] as const;

export type SessionUser = {
  userId: string;
  login: string | null;
  name: string | null;
  expires: Date;
};

export type AppSessionAuthDeps = {
  /** Finds the session row for a session token, joined with its user. */
  lookupSession: (token: string) => Promise<SessionUser | null>;
  /** Reads the raw allowlist at call time, so a changed env applies at once. */
  allowlist: () => string | undefined;
  now?: () => Date;
};

export function readSessionToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const cookies = new Map<string, string>();
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    cookies.set(part.slice(0, index).trim(), part.slice(index + 1).trim());
  }
  for (const name of SESSION_COOKIE_NAMES) {
    const value = cookies.get(name);
    if (!value) continue;
    try {
      return decodeURIComponent(value);
    } catch {
      // A malformed cookie is not a session: skip, so the auth walk moves on.
      return null;
    }
  }
  return null;
}

/**
 * eve route auth that accepts the browser's Auth.js session. The agent runs as
 * its own service, so it can't call `auth()` from next-auth: it reads the
 * session cookie the browser sends to `/eve/v1/*` and checks the session row in
 * Postgres. Returning `null` skips to the next authenticator in the walk.
 */
export function createAppSessionAuth({
  lookupSession,
  allowlist,
  now = () => new Date(),
}: AppSessionAuthDeps): AuthFn<Request> {
  return async (request) => {
    const token = readSessionToken(request.headers.get("cookie"));
    if (!token) return null;

    const session = await lookupSession(token);
    if (!session) return null;
    if (session.expires.getTime() <= now().getTime()) return null;
    if (!isAllowed(session.login, allowlist())) return null;

    return {
      authenticator: "authjs",
      principalId: session.userId,
      principalType: "user",
      attributes: { login: session.login ?? "", name: session.name ?? "" },
    };
  };
}

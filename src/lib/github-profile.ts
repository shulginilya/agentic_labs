import { isAllowed } from "./allowlist";

/** The GitHub OAuth profile, as Auth.js hands it to callbacks and events. */
type GitHubProfile = Record<string, unknown> | undefined;

/** Sign-in decision: the GitHub login (never the display name) must be allowlisted. */
export function signInAllowed(profile: GitHubProfile): boolean {
  const login = typeof profile?.login === "string" ? profile.login : null;
  return isAllowed(login, process.env.AUTH_ALLOWED_GITHUB_LOGINS);
}

export type ProfileFields = { login: string; name: string; image: string | null };

/**
 * The user columns to refresh from GitHub on every sign-in. The Auth.js adapter
 * writes them only when the user is created, so without this a GitHub rename
 * leaves a stale login that the proxy and the eve channel would keep checking.
 */
export function profileFields(profile: GitHubProfile): ProfileFields | null {
  const login = typeof profile?.login === "string" ? profile.login : null;
  if (!login) return null;
  const name = typeof profile?.name === "string" && profile.name ? profile.name : login;
  const image = typeof profile?.avatar_url === "string" ? profile.avatar_url : null;
  return { login, name, image };
}

type SessionWithUser = { user: { login?: string | null } };

/**
 * Session callback: copy the stored GitHub login onto the session. The proxy
 * checks `session.user.login` against the allowlist, and Auth.js's database
 * session user carries only name, email and image.
 */
export function withLogin<S extends SessionWithUser>(
  session: S,
  user: { login?: string | null },
): S {
  session.user.login = user.login ?? null;
  return session;
}

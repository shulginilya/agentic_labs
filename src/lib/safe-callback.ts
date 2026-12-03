/**
 * Keeps a post-sign-in redirect on this site: only a relative path is allowed,
 * so `?callbackUrl=https://evil.example` or `//evil.example` falls back to "/".
 */
export function safeCallbackUrl(value: string | string[] | undefined): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (
    !candidate ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.startsWith("/\\")
  ) {
    return "/";
  }
  return candidate;
}

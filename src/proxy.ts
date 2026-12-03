import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server";
import type { NextAuthRequest } from "next-auth";
import { auth } from "@/auth";
import { isAllowed } from "@/lib/allowlist";

/**
 * Sends signed-out (or no longer allowlisted) visitors to /sign-in.
 * `request.auth` is the database session Auth.js resolved for this request.
 */
export function handleProxy(request: NextAuthRequest): NextResponse {
  const user = request.auth?.user;
  // Re-check the allowlist so removing a login locks out its live sessions too.
  if (user && isAllowed(user.login, process.env.AUTH_ALLOWED_GITHUB_LOGINS)) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/sign-in", request.nextUrl.origin);
  const callbackUrl = request.nextUrl.pathname + request.nextUrl.search;
  if (callbackUrl !== "/") signInUrl.searchParams.set("callbackUrl", callbackUrl);
  return NextResponse.redirect(signInUrl);
}

type ProxyHandler = (request: NextRequest, event: NextFetchEvent) => Promise<Response>;

/**
 * Runs `handleProxy` inside Auth.js. The wrapper form (not a bare `auth()`
 * call) forwards Auth.js's rolling session cookie, so an active user's cookie
 * keeps being extended. With a lazy config (see src/auth.ts) `auth(handler)`
 * resolves to the wrapped handler, hence the `await`.
 * Proxy runs on the Node.js runtime; Next.js needs a function declaration here.
 */
export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<Response> {
  const wrapped = (await auth(handleProxy)) as unknown as ProxyHandler;
  return wrapped(request, event);
}

export const config = {
  matcher: [
    // Everything except: Auth.js routes, the health check, the sign-in page,
    // eve's agent routes (they check auth in agent/channels/eve.ts),
    // Next.js internals and static files.
    "/((?!api/auth|api/health|sign-in|eve/|_eve_internal|\\.well-known|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

import { type NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAllowed } from "@/lib/allowlist";

/**
 * Sends signed-out (or no longer allowlisted) visitors to /sign-in. Proxy runs on the Node.js runtime,
 * so `auth()` checks the database session on every matched request.
 * Public paths are excluded in the matcher below.
 */
export async function proxy(request: NextRequest) {
  const session = await auth();
  // Re-check the allowlist so removing a login locks out its live sessions too.
  if (session?.user && isAllowed(session.user.login, process.env.AUTH_ALLOWED_GITHUB_LOGINS)) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/sign-in", request.nextUrl.origin);
  const callbackUrl = request.nextUrl.pathname + request.nextUrl.search;
  if (callbackUrl !== "/") signInUrl.searchParams.set("callbackUrl", callbackUrl);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: [
    // Everything except: Auth.js routes, the health check, the sign-in page,
    // eve's agent routes (they check auth in agent/channels/eve.ts),
    // Next.js internals and static files.
    "/((?!api/auth|api/health|sign-in|eve/|_eve_internal|\\.well-known|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

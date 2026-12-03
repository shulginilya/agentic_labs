import { localDev, vercelOidc } from "eve/channels/auth";
import { eveChannel } from "eve/channels/eve";
import { findSessionUser } from "../../src/db/sessions";
import { createAppSessionAuth } from "../../src/lib/eve-auth";

// Who may call the agent's HTTP routes (/eve/v1/*). eve walks the list in
// order and returns 401 when every entry skips, so anonymous production
// requests are rejected.
export default eveChannel({
  auth: [
    // Browser requests from a signed-in, allowlisted user of the Next.js app.
    createAppSessionAuth({
      lookupSession: findSessionUser,
      allowlist: () => process.env.AUTH_ALLOWED_GITHUB_LOGINS,
    }),
    // The app's own server code and the eve terminal UI on Vercel.
    vercelOidc(),
    // Local development only (`eve dev` / `next dev`); ignored in production.
    localDev(),
  ],
});

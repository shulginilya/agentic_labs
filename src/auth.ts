import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { getDb } from "@/db";
import { accounts, sessions, users, verificationTokens } from "@/db/schema";
import { updateUserProfile } from "@/db/users";
import { profileFields, signInAllowed } from "@/lib/github-profile";

// The config is a function so the database client is created on the first
// request, never at import time (a `next build` needs no database).
export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  adapter: DrizzleAdapter(getDb(), {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  // Database sessions: the session cookie is an opaque token, so the eve agent
  // can verify it against the same `session` table (see agent/channels/eve.ts).
  session: { strategy: "database" },
  providers: [
    GitHub({
      profile(profile) {
        return {
          id: String(profile.id),
          name: profile.name ?? profile.login,
          email: profile.email,
          image: profile.avatar_url,
          login: profile.login,
        };
      },
    }),
  ],
  pages: { signIn: "/sign-in", error: "/sign-in" },
  callbacks: {
    // Refusing here sends the user to /sign-in?error=AccessDenied.
    signIn: ({ profile }) => signInAllowed(profile),
    session({ session, user }) {
      session.user.login = user.login ?? null;
      return session;
    },
  },
  events: {
    // Keep the stored login current: the proxy and the eve channel check it on
    // every request, and the adapter only writes it when the user is created.
    async signIn({ user, profile }) {
      const fields = profileFields(profile);
      if (!user.id || !fields) return;
      await updateUserProfile(user.id, fields);
    },
  },
}));

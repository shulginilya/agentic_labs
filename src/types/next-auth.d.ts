import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    login?: string | null;
  }

  interface Session {
    user: { login: string | null } & DefaultSession["user"];
  }
}

declare module "@auth/core/adapters" {
  interface AdapterUser {
    login?: string | null;
  }
}

# agentic_labs

Internal tool for creating AI agents and managing AI-related work.

**Stack:** Next.js 16 (App Router, React 19, Cache Components) · [eve](https://eve.dev) agents · PostgreSQL with Drizzle ORM · Auth.js (GitHub) · Tailwind CSS v4 + shadcn/ui · TypeScript · Vitest · pnpm · Node 24 · Vercel.

## How it fits together

```
agent/                    eve agent, served at /eve/v1/* (Next.js hosts it via withEve)
  agent.ts                model and runtime config
  instructions.md         system prompt
  channels/eve.ts         who may call the agent (Auth.js session, Vercel OIDC, local dev)
src/
  app/(dashboard)/        signed-in pages: Overview (/), Agents, Chat
  app/sign-in/            GitHub sign-in
  app/api/auth/           Auth.js routes
  app/api/health/         GET /api/health: app + database check (public)
  auth.ts                 Auth.js config (GitHub, allowlist, database sessions)
  proxy.ts                redirects signed-out or non-allowlisted visitors to /sign-in
  db/schema.ts            Drizzle schema (Auth.js tables + agents)
  components/ui/          shadcn/ui components
drizzle/                  generated SQL migrations
docker-compose.yml        local PostgreSQL
```

- **Auth.** Sign-in is GitHub only, limited to the logins in `AUTH_ALLOWED_GITHUB_LOGINS`. An empty list lets nobody in. The stored login is refreshed from GitHub on every sign-in, so after a GitHub rename, put the new login in the allowlist and remove the old one: GitHub frees a renamed login, and anyone who claims it would pass the allowlist while it is still listed. Sessions live in Postgres. The proxy re-checks the allowlist on every request, so removing a login locks out its existing sessions.
- **Agent.** `next.config.ts` wraps the config with `withEve`. In development, `next dev` also starts `eve dev` and forwards `/eve/v1/*` to it. On Vercel, the agent deploys as its own service in the same project. The browser calls the agent on the app's own origin, and `agent/channels/eve.ts` accepts the Auth.js session cookie by looking the session up in Postgres.

## Local setup

Prerequisites: Node 24, pnpm 9 (`corepack enable`), Docker.

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Create your env file and fill it in (see [Environment variables](#environment-variables)):
   ```bash
   cp .env.example .env.local
   ```
3. Create a GitHub OAuth app at <https://github.com/settings/developers>:
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

   Put its Client ID and a generated secret into `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`. Add your GitHub login to `AUTH_ALLOWED_GITHUB_LOGINS`.

4. Give the agent a model credential: either set `AI_GATEWAY_API_KEY` (create one at <https://vercel.com/dashboard/ai/api-keys>), or run `pnpm exec eve link` to link a Vercel project and pull `VERCEL_OIDC_TOKEN` into `.env.local`.
5. Start Postgres and apply the migrations:
   ```bash
   docker compose up -d
   pnpm db:migrate
   ```
6. Start the app (this also starts the agent):
   ```bash
   pnpm dev
   ```
   Open <http://localhost:3000>, sign in with GitHub, then try **Chat**.

Check that the app and the database are up with `curl localhost:3000/api/health`. It returns `{"status":"ok","db":"ok"}`, or `503` when the database is down.

## Scripts

| Script             | What it does                                                              |
| ------------------ | ------------------------------------------------------------------------- |
| `pnpm dev`         | Next.js dev server on :3000, plus the eve agent                           |
| `pnpm agent:dev`   | The agent alone, in the eve terminal UI (handy for prompt work)           |
| `pnpm build`       | Production build of the Next.js app (what Vercel runs)                    |
| `pnpm build:agent` | Builds the eve agent into `.output/` (`pnpm start` runs it for you)       |
| `pnpm build:all`   | `build:agent` then `build`                                                |
| `pnpm start`       | Rebuilds the agent, then serves the production build with it              |
| `pnpm typecheck`   | Generates route types and runs `tsc --noEmit`                             |
| `pnpm lint`        | ESLint                                                                    |
| `pnpm test`        | Unit tests with Vitest, once (`pnpm test:watch` to watch)                 |
| `pnpm test:db`     | Database integration tests (`*.db.test.ts`); needs `docker compose up -d` |
| `pnpm format`      | Prettier, writing changes (`pnpm format:check` only checks)               |
| `pnpm db:generate` | Creates a SQL migration in `drizzle/` from changes to `src/db/schema.ts`  |
| `pnpm db:migrate`  | Applies pending migrations to `DATABASE_URL`                              |
| `pnpm db:studio`   | Opens Drizzle Studio to browse the database                               |

To change the schema, edit `src/db/schema.ts`, run `pnpm db:generate --name <change>`, review the SQL, then run `pnpm db:migrate`.

To run a production build locally, set `AUTH_TRUST_HOST=true` in `.env.local`, then run `pnpm build && pnpm start`.

## Environment variables

| Variable                     | Required | Purpose                                                                                 |
| ---------------------------- | -------- | --------------------------------------------------------------------------------------- |
| `DATABASE_URL`               | yes      | Postgres connection string. Local default matches `docker-compose.yml`.                 |
| `AUTH_SECRET`                | yes      | Auth.js secret: `pnpm dlx auth secret` or `openssl rand -base64 33`.                    |
| `AUTH_GITHUB_ID`             | yes      | GitHub OAuth app client ID.                                                             |
| `AUTH_GITHUB_SECRET`         | yes      | GitHub OAuth app client secret.                                                         |
| `AUTH_ALLOWED_GITHUB_LOGINS` | yes      | Comma-separated GitHub logins allowed to sign in, case-insensitive. Empty means nobody. |
| `AI_GATEWAY_API_KEY`         | one of   | Vercel AI Gateway key for the agent's model calls.                                      |
| `VERCEL_OIDC_TOKEN`          | one of   | Written by `eve link` / `vercel env pull`. On Vercel it is provided automatically.      |
| `AUTH_TRUST_HOST`            | no       | `true` only for `pnpm start` outside Vercel.                                            |

The agent's model is set in `agent/agent.ts`: `nvidia/nemotron-3.5-lightning-free` through the AI Gateway, a free-tier model. Free-tier models may keep or train on prompts and replies, so don't send them secrets. Change it with `pnpm exec eve set model <gateway model id>`; models are listed at <https://vercel.com/ai-gateway/models>.

## Deploy to Vercel

1. Push the repository to GitHub and import it in Vercel (framework: Next.js; the defaults work). Or, from the project root, run `pnpm exec eve link` and then `pnpm exec eve deploy`.
2. Add a Postgres database from the Vercel Marketplace (for example Neon) and connect it to the project, so `DATABASE_URL` is set. Run the migrations against it once:
   ```bash
   DATABASE_URL="<production url>" pnpm db:migrate
   ```
3. Create a second GitHub OAuth app for production, with callback `https://<your-domain>/api/auth/callback/github`.
4. In the project's environment variables, set `AUTH_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` and `AUTH_ALLOWED_GITHUB_LOGINS`. The agent uses the project's OIDC token for the AI Gateway, so `AI_GATEWAY_API_KEY` is optional on Vercel.
5. Deploy. The Next.js app and the eve agent ship together as one project. Check `https://<your-domain>/api/health`.

## Notes

- `AGENTS.md` is maintained by `next dev`: it tells coding agents to read the version-matched docs in `node_modules/next/dist/docs/`. eve's docs for the installed version are in `node_modules/eve/docs/`.
- With Cache Components on, anything that reads the session must be request-time (`await connection()`) and sit inside a `<Suspense>` boundary. See `src/components/nav-user.tsx`.

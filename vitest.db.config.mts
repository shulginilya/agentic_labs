import react from "@vitejs/plugin-react";
import { config } from "dotenv";
import { defineConfig } from "vitest/config";

// Database integration tests: need Postgres (`docker compose up -d`) and
// DATABASE_URL from .env.local. Run with `pnpm test:db`.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["src/**/*.db.test.ts"],
    fileParallelism: false,
  },
});

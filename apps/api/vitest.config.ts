// SPDX-License-Identifier: AGPL-3.0-only
// Tests run inside workerd (the Workers runtime) through Miniflare, so Prisma,
// BetterAuth and Web Crypto are exercised exactly as they run in production.
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: "./wrangler.jsonc" },
      miniflare: {
        bindings: {
          // Empty string = skip the database tests.
          TEST_DATABASE_URL: process.env.TEST_DATABASE_URL ?? "",
        },
      },
    }),
  ],
  test: {
    // Auth tests share one database; run files one at a time.
    fileParallelism: false,
  },
});

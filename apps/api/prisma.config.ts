// SPDX-License-Identifier: AGPL-3.0-only
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // `prisma generate` runs on install without a database, so the URL may be empty there.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});

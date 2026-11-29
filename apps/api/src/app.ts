// SPDX-License-Identifier: AGPL-3.0-only
import { Hono } from "hono";
import { cors } from "hono/cors";
import { connectionString, type Env } from "./env";
import { createAuth } from "./lib/auth";
import { createPrisma, type PrismaClient } from "./lib/db";
import { createEmailSender } from "./lib/email";
import type { SyncEntity } from "./sync/entity";
import { SYNC_ENTITIES } from "./sync/entities";
import { syncRoutes, type SyncVariables } from "./sync/routes";

export function trustedOrigins(env: Pick<Env, "TRUSTED_ORIGINS">): string[] {
  return env.TRUSTED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function authFor(env: Env, prisma: PrismaClient) {
  return createAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: trustedOrigins(env),
    prisma,
    sendEmail: createEmailSender(env),
  });
}

export interface AppOptions {
  syncEntities: Record<string, SyncEntity>;
  /** Rows per pull page; small in tests so paging is exercised. */
  pullLimit?: number;
}

export function createApp({ syncEntities, pullLimit }: AppOptions) {
  const app = new Hono<{ Bindings: Env; Variables: SyncVariables }>();

  app.use("/api/*", async (c, next) => {
    const allowed = trustedOrigins(c.env);
    return cors({
      origin: (origin) => (allowed.includes(origin) ? origin : null),
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "POST", "OPTIONS"],
      credentials: true,
      maxAge: 600,
    })(c, next);
  });

  app.get("/health", (c) => c.json({ ok: true }));

  app.on(["GET", "POST"], "/api/auth/*", async (c) => {
    const prisma = createPrisma(connectionString(c.env));
    return authFor(c.env, prisma).handler(c.req.raw);
  });

  // Every route below acts for the signed-in user only. A write must be JSON and, from a browser,
  // come from a trusted origin, so another site can't post one with the user's cookie.
  app.use("/api/v1/*", async (c, next) => {
    if (c.req.method === "POST") {
      const origin = c.req.header("Origin");
      if (origin && !trustedOrigins(c.env).includes(origin)) return c.json({ error: "Origin not allowed" }, 403);
      if (!c.req.header("Content-Type")?.startsWith("application/json")) return c.json({ error: "Send JSON" }, 415);
    }
    const prisma = createPrisma(connectionString(c.env));
    const session = await authFor(c.env, prisma).api.getSession({ headers: c.req.raw.headers });
    if (!session) return c.json({ error: "Sign in first" }, 401);
    c.set("userId", session.user.id);
    c.set("prisma", prisma);
    await next();
  });

  app.route("/api/v1", syncRoutes(syncEntities, pullLimit));

  app.notFound((c) => c.json({ error: "Not found" }, 404));

  app.onError((error, c) => {
    // Never echo internals (keys, SQL) to the client.
    console.error(error);
    return c.json({ error: "Something went wrong" }, 500);
  });

  return app;
}

export const app = createApp({ syncEntities: SYNC_ENTITIES });

// SPDX-License-Identifier: AGPL-3.0-only
import { Hono } from "hono";
import { cors } from "hono/cors";
import { connectionString, type Env } from "./env";
import { createAuth } from "./lib/auth";
import { createPrisma } from "./lib/db";
import { createEmailSender } from "./lib/email";

export function trustedOrigins(env: Pick<Env, "TRUSTED_ORIGINS">): string[] {
  return env.TRUSTED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const app = new Hono<{ Bindings: Env }>();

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
  const auth = createAuth({
    baseURL: c.env.BETTER_AUTH_URL,
    secret: c.env.BETTER_AUTH_SECRET,
    trustedOrigins: trustedOrigins(c.env),
    prisma,
    sendEmail: createEmailSender(c.env),
  });
  return auth.handler(c.req.raw);
});

app.notFound((c) => c.json({ error: "Not found" }, 404));

app.onError((error, c) => {
  // Never echo internals (keys, SQL) to the client.
  console.error(error);
  return c.json({ error: "Something went wrong" }, 500);
});

// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Runs the real Hono app and BetterAuth against a real Postgres.
 * Needs TEST_DATABASE_URL pointing at a migrated, disposable database
 * (CI starts one; locally: `pnpm db:deploy` against a test database first).
 * Skipped when it isn't set.
 */
import { env as workerEnv } from "cloudflare:workers";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "./app";
import type { Env } from "./env";
import { createPrisma } from "./lib/db";

const DATABASE_URL = (workerEnv as unknown as { TEST_DATABASE_URL: string }).TEST_DATABASE_URL || undefined;
const ORIGIN = "http://localhost:8081";

const env: Env = {
  DATABASE_URL,
  // Made per run, so no secret-looking literal sits in the repository (gitleaks flags one).
  BETTER_AUTH_SECRET: `test-${crypto.randomUUID()}`,
  BETTER_AUTH_URL: "http://localhost:8787",
  TRUSTED_ORIGINS: ORIGIN,
  ENCRYPTION_KEK: btoa(String.fromCharCode(...new Uint8Array(32).fill(1))),
};

function post(path: string, body: unknown, cookie?: string) {
  return app.request(
    path,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN, ...(cookie ? { Cookie: cookie } : {}) },
      body: JSON.stringify(body),
    },
    env,
  );
}

function sessionCookie(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
}

describe("health", () => {
  it("answers without a database", async () => {
    const response = await app.request("/health", {}, env);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("returns JSON 404 for unknown routes", async () => {
    const response = await app.request("/nope", {}, env);
    expect(response.status).toBe(404);
  });
});

describe.skipIf(!DATABASE_URL)("auth against Postgres", () => {
  const prisma = createPrisma(DATABASE_URL ?? "");
  const email = `user-${Date.now()}@example.com`;
  const password = "correct horse battery staple";

  beforeAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  });

  it("signs up, stores a UUIDv7 user and a sign_in_method row", async () => {
    const response = await post("/api/auth/sign-up/email", { email, password, name: "Test User" });
    expect(response.status).toBe(200);

    const user = await prisma.user.findUniqueOrThrow({ where: { email }, include: { signInMethods: true } });
    expect(user.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(user.signInMethods).toHaveLength(1);
    expect(user.signInMethods[0]?.providerId).toBe("credential");
    expect(user.signInMethods[0]?.password).not.toContain(password);
  });

  it("rejects a short password", async () => {
    const response = await post("/api/auth/sign-up/email", {
      email: `short-${email}`,
      password: "short",
      name: "Short",
    });
    expect(response.status).toBe(400);
  });

  it("rejects a wrong password", async () => {
    const response = await post("/api/auth/sign-in/email", { email, password: "wrong password here" });
    expect(response.status).toBe(401);
  });

  it("signs in, reads the session and signs out", async () => {
    const signIn = await post("/api/auth/sign-in/email", { email, password });
    expect(signIn.status).toBe(200);
    const cookie = sessionCookie(signIn);

    const session = await app.request("/api/auth/get-session", { headers: { Cookie: cookie, Origin: ORIGIN } }, env);
    const body = (await session.json()) as { user?: { email: string } } | null;
    expect(body?.user?.email).toBe(email);

    const signOut = await post("/api/auth/sign-out", {}, cookie);
    expect(signOut.status).toBe(200);
    const after = await app.request("/api/auth/get-session", { headers: { Cookie: cookie, Origin: ORIGIN } }, env);
    expect(await after.json()).toBeNull();
  });

  it("refuses requests from an untrusted origin", async () => {
    const response = await app.request(
      "/api/auth/sign-in/email",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
        body: JSON.stringify({ email, password }),
      },
      env,
    );
    expect(response.status).toBe(403);
  });
});

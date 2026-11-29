// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Profile preferences, two-factor enrolment, password change and session management, through
 * the real app against a real Postgres (TEST_DATABASE_URL). Skipped when it isn't set.
 */
import { env as workerEnv } from "cloudflare:workers";
import { afterAll, describe, expect, it } from "vitest";
import { app } from "../app";
import type { Env } from "../env";
import { createPrisma } from "./db";

const DATABASE_URL = (workerEnv as unknown as { TEST_DATABASE_URL: string }).TEST_DATABASE_URL || undefined;
const ORIGIN = "http://localhost:8081";
const PASSWORD = "correct horse battery staple";

const env: Env = {
  DATABASE_URL,
  BETTER_AUTH_SECRET: `test-${crypto.randomUUID()}`,
  BETTER_AUTH_URL: "http://localhost:8787",
  TRUSTED_ORIGINS: ORIGIN,
  ENCRYPTION_KEK: btoa(String.fromCharCode(...new Uint8Array(32).fill(1))),
};

const run = `${Date.now()}`;
const emails: string[] = [];

function newEmail(label: string) {
  const email = `${label}-${run}@example.com`;
  emails.push(email);
  return email;
}

function call(method: "GET" | "POST", path: string, body?: unknown, cookie?: string) {
  return app.request(
    path,
    {
      method,
      headers: { "Content-Type": "application/json", Origin: ORIGIN, ...(cookie ? { Cookie: cookie } : {}) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    },
    env,
  );
}

function cookiesOf(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
}

async function signUp(email: string, extra: Record<string, unknown> = {}) {
  const response = await call("POST", "/api/auth/sign-up/email", { email, password: PASSWORD, name: "Test", ...extra });
  return { response, cookie: cookiesOf(response) };
}

/** RFC 6238 TOTP (SHA-1, 30 s, 6 digits), the defaults BetterAuth's two-factor plugin uses. */
async function totp(secretBase32: string, at = Date.now()): Promise<string> {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of secretBase32.replace(/=+$/, "").toUpperCase()) {
    bits += alphabet.indexOf(char).toString(2).padStart(5, "0");
  }
  const key = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < key.length; i++) key[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  const counter = new DataView(new ArrayBuffer(8));
  counter.setBigUint64(0, BigInt(Math.floor(at / 1000 / 30)));
  const hmacKey = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", hmacKey, counter.buffer));
  const offset = (mac[mac.length - 1] ?? 0) & 0x0f;
  const code = (((mac[offset] ?? 0) & 0x7f) << 24) | ((mac[offset + 1] ?? 0) << 16) | ((mac[offset + 2] ?? 0) << 8) | (mac[offset + 3] ?? 0);
  return String(code % 1_000_000).padStart(6, "0");
}

describe.skipIf(!DATABASE_URL)("profile and security against Postgres", () => {
  const prisma = createPrisma(DATABASE_URL ?? "");

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: emails } } });
    await prisma.$disconnect();
  });

  describe("profile preferences (F-SEC-01)", () => {
    it("defaults to EUR and Croatia on sign-up", async () => {
      const email = newEmail("defaults");
      const { response } = await signUp(email);
      expect(response.status).toBe(200);
      const user = await prisma.user.findUniqueOrThrow({ where: { email } });
      expect(user.baseCurrency).toBe("EUR");
      expect(user.locale).toBe("hr-HR");
    });

    it("keeps a supported region sent at sign-up", async () => {
      const email = newEmail("region");
      const { response } = await signUp(email, { locale: "de-AT" });
      expect(response.status).toBe(200);
      expect((await prisma.user.findUniqueOrThrow({ where: { email } })).locale).toBe("de-AT");
    });

    it("refuses an unsupported region at sign-up", async () => {
      const email = newEmail("bad-region");
      const { response } = await signUp(email, { locale: "xx-XX" });
      expect(response.status).toBe(400);
      expect(await prisma.user.findUnique({ where: { email } })).toBeNull();
    });

    it("updates name, base currency and region, and refuses values off the lists", async () => {
      const email = newEmail("update");
      const { cookie } = await signUp(email);

      const ok = await call("POST", "/api/auth/update-user", { name: "Renamed", baseCurrency: "CHF", locale: "en-GB" }, cookie);
      expect(ok.status).toBe(200);
      let user = await prisma.user.findUniqueOrThrow({ where: { email } });
      expect([user.name, user.baseCurrency, user.locale]).toEqual(["Renamed", "CHF", "en-GB"]);

      expect((await call("POST", "/api/auth/update-user", { baseCurrency: "XYZ" }, cookie)).status).toBe(400);
      expect((await call("POST", "/api/auth/update-user", { locale: "fr-FR" }, cookie)).status).toBe(400);
      user = await prisma.user.findUniqueOrThrow({ where: { email } });
      expect([user.baseCurrency, user.locale]).toEqual(["CHF", "en-GB"]);
    });

    it("needs a session to update", async () => {
      expect((await call("POST", "/api/auth/update-user", { baseCurrency: "USD" })).status).toBe(401);
    });
  });

  describe("two-factor enrolment (F-SEC-02)", () => {
    it("turns on only with the password and a valid code, then guards sign-in", async () => {
      const email = newEmail("totp");
      const { cookie } = await signUp(email);

      const wrong = await call("POST", "/api/auth/two-factor/enable", { password: "not the password" }, cookie);
      expect(wrong.status).toBe(400);

      const enable = await call("POST", "/api/auth/two-factor/enable", { password: PASSWORD }, cookie);
      expect(enable.status).toBe(200);
      const { totpURI, backupCodes } = (await enable.json()) as { totpURI: string; backupCodes: string[] };
      expect(backupCodes).toHaveLength(10);
      const secret = new URL(totpURI).searchParams.get("secret") ?? "";
      expect(secret).not.toBe("");

      // Not on until a code from the authenticator app confirms the secret.
      expect((await prisma.user.findUniqueOrThrow({ where: { email } })).twoFactorEnabled).toBe(false);
      expect((await call("POST", "/api/auth/two-factor/verify-totp", { code: "000000" }, cookie)).status).toBe(401);
      const verify = await call("POST", "/api/auth/two-factor/verify-totp", { code: await totp(secret) }, cookie);
      expect(verify.status).toBe(200);
      expect((await prisma.user.findUniqueOrThrow({ where: { email } })).twoFactorEnabled).toBe(true);

      // A password alone no longer gives a session.
      const signIn = await call("POST", "/api/auth/sign-in/email", { email, password: PASSWORD });
      expect(await signIn.json()).toMatchObject({ twoFactorRedirect: true });
      const pending = cookiesOf(signIn);
      const noSession = await call("GET", "/api/auth/get-session", undefined, pending);
      expect(await noSession.json()).toBeNull();

      // A backup code finishes the sign-in, once.
      const backup = await call("POST", "/api/auth/two-factor/verify-backup-code", { code: backupCodes[0] }, pending);
      expect(backup.status).toBe(200);
      const session = await call("GET", "/api/auth/get-session", undefined, cookiesOf(backup));
      expect(((await session.json()) as { user?: { email: string } }).user?.email).toBe(email);
    });

    it("turns off only with the password", async () => {
      const email = newEmail("totp-off");
      const { cookie } = await signUp(email);
      const enable = await call("POST", "/api/auth/two-factor/enable", { password: PASSWORD }, cookie);
      const secret = new URL(((await enable.json()) as { totpURI: string }).totpURI).searchParams.get("secret") ?? "";
      const verify = await call("POST", "/api/auth/two-factor/verify-totp", { code: await totp(secret) }, cookie);
      // Confirming the code replaces the session, so later calls use the new cookie.
      const fresh = cookiesOf(verify);
      expect(fresh).not.toBe("");

      expect((await call("POST", "/api/auth/two-factor/disable", { password: "not the password" }, fresh)).status).toBe(400);
      expect((await prisma.user.findUniqueOrThrow({ where: { email } })).twoFactorEnabled).toBe(true);
      expect((await call("POST", "/api/auth/two-factor/disable", { password: PASSWORD }, fresh)).status).toBe(200);
      expect((await prisma.user.findUniqueOrThrow({ where: { email } })).twoFactorEnabled).toBe(false);
    });
  });

  describe("password and devices", () => {
    it("changes the password and signs out the other devices", async () => {
      const email = newEmail("password");
      const { cookie: first } = await signUp(email);
      const second = cookiesOf(await call("POST", "/api/auth/sign-in/email", { email, password: PASSWORD }));
      const newPassword = "a different long passphrase";

      const wrong = await call("POST", "/api/auth/change-password", { currentPassword: "nope nope nope", newPassword }, first);
      expect(wrong.status).toBe(400);

      const change = await call(
        "POST",
        "/api/auth/change-password",
        { currentPassword: PASSWORD, newPassword, revokeOtherSessions: true },
        first,
      );
      expect(change.status).toBe(200);
      expect(await (await call("GET", "/api/auth/get-session", undefined, second)).json()).toBeNull();
      expect((await call("POST", "/api/auth/sign-in/email", { email, password: newPassword })).status).toBe(200);
    });

    it("lists only the user's own sessions and cannot revoke someone else's", async () => {
      const mine = newEmail("sessions-mine");
      const theirs = newEmail("sessions-theirs");
      const { cookie: myCookie } = await signUp(mine);
      const { cookie: theirCookie } = await signUp(theirs);

      const list = (await (await call("GET", "/api/auth/list-sessions", undefined, myCookie)).json()) as { userId: string; token: string }[];
      const me = await prisma.user.findUniqueOrThrow({ where: { email: mine } });
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((session) => session.userId === me.id)).toBe(true);

      const them = await prisma.user.findUniqueOrThrow({ where: { email: theirs }, include: { sessions: true } });
      const theirToken = them.sessions[0]?.token ?? "";
      await call("POST", "/api/auth/revoke-session", { token: theirToken }, myCookie);
      const stillThere = await call("GET", "/api/auth/get-session", undefined, theirCookie);
      expect(((await stillThere.json()) as { user?: { email: string } }).user?.email).toBe(theirs);
    });
  });
});

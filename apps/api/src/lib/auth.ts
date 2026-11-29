// SPDX-License-Identifier: AGPL-3.0-only
import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { twoFactor } from "better-auth/plugins/two-factor";
import { v7 as uuidv7 } from "uuid";
import type { PrismaClient } from "./db";
import type { SendEmail } from "./email";

export interface AuthConfig {
  baseURL: string;
  secret: string;
  trustedOrigins: string[];
  prisma: PrismaClient;
  sendEmail: SendEmail;
}

/** The app's deep-link scheme; native clients send it as their origin. */
export const APP_SCHEME = "pluthos://";

/**
 * BetterAuth (F-SEC-02): email + password with TOTP and backup codes.
 * Passkeys (N8) and multi-session (Q12) are added only after their prototypes pass.
 */
export function createAuth(config: AuthConfig) {
  return betterAuth({
    appName: "Pluthos Core",
    baseURL: config.baseURL,
    basePath: "/api/auth",
    secret: config.secret,
    database: prismaAdapter(config.prisma, { provider: "postgresql" }),
    // N1: BetterAuth's `account` table is our `sign_in_method`.
    account: { modelName: "signInMethod" },
    trustedOrigins: [...config.trustedOrigins, APP_SCHEME],
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      sendResetPassword: async ({ user, url }) => {
        await config.sendEmail({
          to: user.email,
          subject: "Reset your Pluthos password",
          text: `Someone asked to reset the password for this address.\n\nReset it here: ${url}\n\nIf it wasn't you, ignore this email.`,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }) => {
        await config.sendEmail({
          to: user.email,
          subject: "Confirm your email for Pluthos",
          text: `Confirm your email address: ${url}`,
        });
      },
    },
    plugins: [twoFactor({ issuer: "Pluthos Core" }), expo()],
    advanced: {
      database: { generateId: () => uuidv7() },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

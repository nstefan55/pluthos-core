// SPDX-License-Identifier: AGPL-3.0-only
/** Bindings and secrets the Worker receives. Names match `.dev.vars.example`. */
export interface Env {
  /** Cloudflare Hyperdrive in front of Neon (production). */
  HYPERDRIVE?: { connectionString: string };
  /** Direct connection string, used when Hyperdrive is absent (local dev, self-hosting). */
  DATABASE_URL?: string;
  BETTER_AUTH_SECRET: string;
  /** Public URL of this API, e.g. https://api.pluthos.app */
  BETTER_AUTH_URL: string;
  /** Comma-separated web origins allowed to call the API, e.g. http://localhost:8081 */
  TRUSTED_ORIGINS: string;
  /** Base64 of 32 random bytes. Wraps the per-value data keys (safety rule S3). */
  ENCRYPTION_KEK: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}

export function connectionString(env: Env): string {
  const url = env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL;
  if (!url) throw new Error("No database configured: set HYPERDRIVE or DATABASE_URL");
  return url;
}

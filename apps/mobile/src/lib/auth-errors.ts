// SPDX-License-Identifier: AGPL-3.0-only
/** Plain-words messages for BetterAuth error codes (design system §13: say what failed and what to do). */
const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That email and password don't match. Check both and try again.",
  USER_ALREADY_EXISTS: "There's already an account with this email. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "There's already an account with this email. Sign in instead.",
  PASSWORD_TOO_SHORT: "Use at least 12 characters for your password.",
  INVALID_EMAIL: "Enter a valid email address.",
  INVALID_CODE: "That code didn't work. Codes change every 30 seconds; try the current one.",
  INVALID_TWO_FACTOR_COOKIE: "This sign-in timed out. Start again.",
  INVALID_PASSWORD: "That password isn't right. Try again.",
  INVALID_BACKUP_CODE: "That backup code didn't work. Check it, or use one you haven't used before.",
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: "Too many tries. Wait for a new code in your app, then try again.",
  ACCOUNT_TEMPORARILY_LOCKED: "Too many wrong codes. Wait a few minutes, then try again.",
  TOTP_ALREADY_ENABLED: "Two-factor is already on for this account.",
  SESSION_EXPIRED: "For your security, sign in again to change this.",
  PASSWORD_TOO_LONG: "That password is too long. Use 128 characters or fewer.",
};

export function authErrorMessage(error: { code?: string | undefined; message?: string | undefined } | null): string {
  if (!error) return "";
  return (error.code && MESSAGES[error.code]) || "Something went wrong. Check your connection and try again.";
}

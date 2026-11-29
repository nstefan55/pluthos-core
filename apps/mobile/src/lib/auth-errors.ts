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
};

export function authErrorMessage(error: { code?: string | undefined; message?: string | undefined } | null): string {
  if (!error) return "";
  return (error.code && MESSAGES[error.code]) || "Something went wrong. Check your connection and try again.";
}

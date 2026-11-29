// SPDX-License-Identifier: AGPL-3.0-only
import { Platform } from "react-native";

/**
 * The web app's memory of who was signed in, so the installed app still opens signed in when it
 * starts offline and the session can't be checked. Only the user id and the session's expiry are
 * kept, never the token: the session itself stays in the API's HTTP-only cookie. On iOS and
 * Android the BetterAuth Expo plugin keeps its own copy, so this does nothing there.
 */
const KEY = "pluthos_last_session";

interface LastSession {
  userId: string;
  expiresAt: string;
}

function storage(): Storage | null {
  if (Platform.OS !== "web") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function rememberSession(userId: string, expiresAt: Date | string): void {
  const value: LastSession = { userId, expiresAt: new Date(expiresAt).toISOString() };
  try {
    storage()?.setItem(KEY, JSON.stringify(value));
  } catch {
    // Storage full or blocked: the app still works online.
  }
}

export function forgetSession(): void {
  try {
    storage()?.removeItem(KEY);
  } catch {
    // Nothing to forget.
  }
}

/** The user who was signed in last, unless that session has expired. */
export function lastSessionUserId(): string | null {
  try {
    const raw = storage()?.getItem(KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<LastSession>;
    if (typeof value.userId !== "string" || typeof value.expiresAt !== "string") return null;
    return Date.parse(value.expiresAt) > Date.now() ? value.userId : null;
  } catch {
    return null;
  }
}

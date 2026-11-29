// SPDX-License-Identifier: AGPL-3.0-only
import { batchResponseSchema, pullResponseSchema, type SyncTransport } from "@pluthos/domain";
import { Platform } from "react-native";
import { authClient } from "../auth-client";
import { API_URL } from "../config";

/** The server answered with an error status. 401 means the session is gone. */
export class SyncHttpError extends Error {
  constructor(readonly status: number) {
    super(`Sync request failed with ${status}`);
  }
}

async function call(path: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers);
  // The web sends the HTTP-only session cookie itself; the apps keep it in secure storage.
  if (Platform.OS !== "web") {
    const cookie = await authClient.getCookie();
    if (cookie) headers.set("Cookie", cookie);
  }
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    credentials: Platform.OS === "web" ? "include" : "omit",
  });
  if (!response.ok) throw new SyncHttpError(response.status);
  return response.json();
}

export const syncTransport: SyncTransport = {
  pull: async (checkpoint) => pullResponseSchema.parse(await call(`/api/v1/sync?checkpoint=${checkpoint}`)),
  push: async (entity, batch) =>
    batchResponseSchema.parse(
      await call(`/api/v1/batch/${encodeURIComponent(entity)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch),
      }),
    ),
};

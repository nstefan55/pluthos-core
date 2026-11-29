// SPDX-License-Identifier: AGPL-3.0-only
import type { SyncStorage } from "@pluthos/domain";

/**
 * The device's sync store: SQLite on iOS and Android (`device-store.ts`), IndexedDB on the web
 * (`device-store.web.ts`). One store per device; it remembers whose data it holds, so another
 * user signing in on the same device starts empty.
 */
export interface DeviceStore extends SyncStorage {
  owner(): Promise<string | null>;
  setOwner(userId: string): Promise<void>;
}

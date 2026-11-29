// SPDX-License-Identifier: AGPL-3.0-only
import type { SyncEntity } from "./entity";

/**
 * Every table that syncs, by wire name. Empty until the first synced table lands (Phase 2:
 * accounts, wallets, transactions). Adding one is a migration plus an entry made with
 * `defineEntity()`; the routes, the change counter and the owner checks need nothing else.
 */
export const SYNC_ENTITIES: Record<string, SyncEntity> = {};

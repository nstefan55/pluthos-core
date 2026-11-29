// SPDX-License-Identifier: AGPL-3.0-only
import { type OutboxOp, type SyncRow, syncRowSchema } from "@pluthos/domain";
import { openDatabaseAsync } from "expo-sqlite";
import type { DeviceStore } from "./types";

const SCHEMA = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sync_row (entity TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (entity, id));
CREATE TABLE IF NOT EXISTS outbox (seq INTEGER PRIMARY KEY NOT NULL, data TEXT NOT NULL);
`;

/** iOS and Android: one SQLite file in the app's private storage. Rows are kept as JSON. */
export async function openDeviceStore(): Promise<DeviceStore> {
  const db = await openDatabaseAsync("pluthos-sync.db");
  await db.execAsync(SCHEMA);
  const getMeta = async (key: string) =>
    (await db.getFirstAsync<{ value: string }>("SELECT value FROM meta WHERE key = ?", key))?.value ?? null;
  const setMeta = async (key: string, value: string) => {
    await db.runAsync("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)", key, value);
  };

  return {
    owner: () => getMeta("owner"),
    setOwner: (userId) => setMeta("owner", userId),
    async load() {
      const rows: Record<string, SyncRow[]> = {};
      for (const { entity, data } of await db.getAllAsync<{ entity: string; data: string }>("SELECT entity, data FROM sync_row")) {
        (rows[entity] ??= []).push(syncRowSchema.parse(JSON.parse(data)));
      }
      const outbox = (await db.getAllAsync<{ data: string }>("SELECT data FROM outbox ORDER BY seq")).map(
        ({ data }) => JSON.parse(data) as OutboxOp,
      );
      return { checkpoint: Number((await getMeta("checkpoint")) ?? 0), rows, outbox };
    },
    saveRows: (entity, upserts, deletes) =>
      db.withExclusiveTransactionAsync(async (txn) => {
        for (const row of upserts) {
          await txn.runAsync("INSERT OR REPLACE INTO sync_row (entity, id, data) VALUES (?, ?, ?)", entity, row.id, JSON.stringify(row));
        }
        for (const id of deletes) await txn.runAsync("DELETE FROM sync_row WHERE entity = ? AND id = ?", entity, id);
      }),
    saveOutbox: (ops) =>
      db.withExclusiveTransactionAsync(async (txn) => {
        await txn.runAsync("DELETE FROM outbox");
        for (const op of ops) await txn.runAsync("INSERT INTO outbox (seq, data) VALUES (?, ?)", op.seq, JSON.stringify(op));
      }),
    saveCheckpoint: (checkpoint) => setMeta("checkpoint", String(checkpoint)),
    clear: () => db.execAsync("DELETE FROM meta; DELETE FROM sync_row; DELETE FROM outbox;"),
  };
}

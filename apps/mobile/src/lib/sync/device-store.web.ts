// SPDX-License-Identifier: AGPL-3.0-only
import { memoryStorage, type OutboxOp, type SyncRow } from "@pluthos/domain";
import type { DeviceStore } from "./types";

/**
 * The web (and the iPhone home-screen app): IndexedDB, which every browser has and which needs no
 * special server headers. Where it can't open (a locked-down browser), sync still works for the
 * session from memory.
 */

const NAME = "pluthos-sync";
const STORES = ["meta", "rows", "outbox"] as const;

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function open(): Promise<IDBDatabase> {
  const request = indexedDB.open(NAME, 1);
  request.onupgradeneeded = () => {
    for (const store of STORES) request.result.createObjectStore(store);
  };
  return result(request);
}

async function write(db: IDBDatabase, stores: string[], fill: (tx: IDBTransaction) => void): Promise<void> {
  const tx = db.transaction(stores, "readwrite");
  fill(tx);
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function openDeviceStore(): Promise<DeviceStore> {
  let db: IDBDatabase;
  try {
    db = await open();
  } catch {
    let owner: string | null = null;
    return { ...memoryStorage(), owner: async () => owner, setOwner: async (id) => void (owner = id) };
  }

  return {
    async owner() {
      const value: unknown = await result(db.transaction("meta").objectStore("meta").get("owner"));
      return typeof value === "string" ? value : null;
    },
    setOwner: (userId) => write(db, ["meta"], (tx) => tx.objectStore("meta").put(userId, "owner")),
    async load() {
      const tx = db.transaction([...STORES]);
      const [checkpoint, stored, ops] = await Promise.all([
        result<unknown>(tx.objectStore("meta").get("checkpoint")),
        result<{ entity: string; row: SyncRow }[]>(tx.objectStore("rows").getAll()),
        result<OutboxOp[]>(tx.objectStore("outbox").getAll()),
      ]);
      const rows: Record<string, SyncRow[]> = {};
      for (const { entity, row } of stored) (rows[entity] ??= []).push(row);
      return { checkpoint: typeof checkpoint === "number" ? checkpoint : 0, rows, outbox: ops.sort((a, b) => a.seq - b.seq) };
    },
    saveRows: (entity, upserts, deletes) =>
      write(db, ["rows"], (tx) => {
        const rows = tx.objectStore("rows");
        for (const row of upserts) rows.put({ entity, row }, [entity, row.id]);
        for (const id of deletes) rows.delete([entity, id]);
      }),
    saveOutbox: (ops) =>
      write(db, ["outbox"], (tx) => {
        const outbox = tx.objectStore("outbox");
        outbox.clear();
        for (const op of ops) outbox.put(op, op.seq);
      }),
    saveCheckpoint: (checkpoint) => write(db, ["meta"], (tx) => tx.objectStore("meta").put(checkpoint, "checkpoint")),
    clear: () => write(db, [...STORES], (tx) => STORES.forEach((store) => tx.objectStore(store).clear())),
  };
}

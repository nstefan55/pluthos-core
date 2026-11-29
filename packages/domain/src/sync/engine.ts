// SPDX-License-Identifier: AGPL-3.0-only
import {
  applyBatchResult,
  applyPull,
  emptyState,
  materialize,
  normalize,
  type OutboxOp,
  recordAdd,
  recordDelete,
  recordUpdate,
  type SyncState,
  takeBatches,
  type Touched,
  type ViewRow,
} from "./outbox";
import type { BatchRequest, BatchResponse, PullResponse, SyncFields, SyncRow } from "./protocol";

/** Where a device keeps its copy. One implementation per platform (IndexedDB, SQLite, memory in tests). */
export interface SyncStorage {
  load(): Promise<StoredSync>;
  /** Writes these rows and removes these ids, for one entity. */
  saveRows(entity: string, upserts: SyncRow[], deletes: string[]): Promise<void>;
  /** Replaces the whole outbox; it is small. */
  saveOutbox(ops: OutboxOp[]): Promise<void>;
  saveCheckpoint(checkpoint: number): Promise<void>;
  /** Removes everything, e.g. on sign-out. */
  clear(): Promise<void>;
}

export interface StoredSync {
  checkpoint: number;
  rows: Record<string, SyncRow[]>;
  outbox: OutboxOp[];
}

/** How a device talks to the server. Throws when the server can't be reached or refuses. */
export interface SyncTransport {
  pull(checkpoint: number): Promise<PullResponse>;
  push(entity: string, batch: BatchRequest): Promise<BatchResponse>;
}

/** Rounds of pushing per sync, so rows another device keeps changing can't loop forever. */
const MAX_PUSH_ROUNDS = 5;

/** What changed: a write on this device, or the state after (part of) a sync. */
export type SyncChange = "local" | "sync";

/** Storage that ignores writes once the engine is closed, so a sync still running can't refill a cleared store. */
function guarded(storage: SyncStorage, closed: () => boolean): SyncStorage {
  return {
    load: () => storage.load(),
    saveRows: async (entity, upserts, deletes) => (closed() ? undefined : storage.saveRows(entity, upserts, deletes)),
    saveOutbox: async (ops) => (closed() ? undefined : storage.saveOutbox(ops)),
    saveCheckpoint: async (checkpoint) => (closed() ? undefined : storage.saveCheckpoint(checkpoint)),
    clear: () => storage.clear(),
  };
}

/**
 * One device's sync: local writes go to the outbox and storage at once (they work offline), and
 * `sync()` pushes the outbox, then pulls everything after the checkpoint. Only one sync runs at a
 * time; a sync asked for while one runs starts again when it ends.
 */
export class SyncEngine {
  private readonly inFlight = new Set<number>();
  private readonly listeners = new Set<(change: SyncChange) => void>();
  private readonly storage: SyncStorage;
  /** Shown rows per entity, kept until the next change so the same array comes back (React's external stores need that). */
  private readonly shown = new Map<string, ViewRow[]>();
  private running: Promise<void> | null = null;
  private again = false;
  private closed = false;

  private constructor(
    private readonly state: SyncState,
    storage: SyncStorage,
    private readonly transport: SyncTransport,
    private readonly newId: () => string,
  ) {
    this.storage = guarded(storage, () => this.closed);
  }

  static async open(storage: SyncStorage, transport: SyncTransport, newId: () => string): Promise<SyncEngine> {
    const stored = await storage.load();
    const state = emptyState();
    state.checkpoint = stored.checkpoint;
    for (const [entity, rows] of Object.entries(stored.rows)) {
      state.rows.set(entity, new Map(rows.map((row) => [row.id, row])));
    }
    state.outbox = stored.outbox.map((op) => ({ ...op }));
    normalize(state);
    return new SyncEngine(state, storage, transport, newId);
  }

  get checkpoint(): number {
    return this.state.checkpoint;
  }

  /** Changes made on this device that the server has not confirmed yet. */
  get pendingCount(): number {
    return this.state.outbox.length;
  }

  /** The rows the app shows for one entity. The same array is returned until something changes. */
  rows(entity: string): ViewRow[] {
    let rows = this.shown.get(entity);
    if (!rows) this.shown.set(entity, (rows = materialize(this.state, entity)));
    return rows;
  }

  subscribe(listener: (change: SyncChange) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  async add(entity: string, fields: SyncFields): Promise<string> {
    const id = this.newId();
    recordAdd(this.state, entity, id, fields);
    await this.afterLocalWrite();
    return id;
  }

  async update(entity: string, id: string, fields: SyncFields): Promise<void> {
    recordUpdate(this.state, entity, id, fields, this.inFlight);
    await this.afterLocalWrite();
  }

  async remove(entity: string, id: string): Promise<void> {
    recordDelete(this.state, entity, id, this.inFlight);
    await this.afterLocalWrite();
  }

  /** Stops syncing and writing to storage, e.g. before the store is cleared on sign-out. */
  close(): void {
    this.closed = true;
    this.listeners.clear();
  }

  sync(): Promise<void> {
    if (this.closed) return Promise.resolve();
    if (this.running) {
      this.again = true;
      return this.running;
    }
    this.running = (async () => {
      try {
        do {
          this.again = false;
          await this.push();
          await this.pull();
        } while (this.again && !this.closed);
      } finally {
        this.running = null;
      }
    })();
    return this.running;
  }

  private async afterLocalWrite(): Promise<void> {
    this.shown.clear();
    await this.storage.saveOutbox(this.state.outbox);
    this.notify("local");
  }

  private async push(): Promise<void> {
    for (let round = 0; round < MAX_PUSH_ROUNDS; round++) {
      const batches = takeBatches(this.state, this.inFlight);
      if (batches.length === 0) return;
      await this.storage.saveOutbox(this.state.outbox);
      try {
        for (const batch of batches) {
          const response = await this.transport.push(batch.entity, batch.request);
          for (const op of batch.ops) this.inFlight.delete(op.seq);
          await this.saveTouched(applyBatchResult(this.state, batch, response));
        }
      } finally {
        for (const batch of batches) for (const op of batch.ops) this.inFlight.delete(op.seq);
        normalize(this.state);
        await this.storage.saveOutbox(this.state.outbox);
        this.notify("sync");
      }
    }
  }

  private async pull(): Promise<void> {
    while (!this.closed) {
      const response = await this.transport.pull(this.state.checkpoint);
      // Rows first, then the checkpoint: if the app stops in between, the next pull repeats safely.
      await this.saveTouched(applyPull(this.state, response));
      await this.storage.saveCheckpoint(this.state.checkpoint);
      this.notify("sync");
      if (!response.more) return;
    }
  }

  private async saveTouched(touched: Touched): Promise<void> {
    for (const [entity, ids] of touched) {
      const rows = this.state.rows.get(entity);
      const upserts: SyncRow[] = [];
      const deletes: string[] = [];
      for (const id of ids) {
        const row = rows?.get(id);
        if (row) upserts.push(row);
        else deletes.push(id);
      }
      await this.storage.saveRows(entity, upserts, deletes);
    }
  }

  private notify(change: SyncChange): void {
    this.shown.clear();
    for (const listener of this.listeners) listener(change);
  }
}

/** Storage that lives only in memory: for tests, and for a session that must leave nothing behind. */
export function memoryStorage(): SyncStorage & { snapshot(): StoredSync } {
  let checkpoint = 0;
  let outbox: OutboxOp[] = [];
  const rows = new Map<string, Map<string, SyncRow>>();
  const snapshot = (): StoredSync => ({
    checkpoint,
    rows: Object.fromEntries([...rows].map(([entity, byId]) => [entity, [...byId.values()]])),
    outbox: outbox.map((op) => ({ ...op, fields: { ...op.fields } })),
  });
  return {
    snapshot,
    load: async () => snapshot(),
    saveRows: async (entity, upserts, deletes) => {
      const byId = rows.get(entity) ?? new Map<string, SyncRow>();
      rows.set(entity, byId);
      for (const row of upserts) byId.set(row.id, { ...row });
      for (const id of deletes) byId.delete(id);
    },
    saveOutbox: async (ops) => {
      outbox = ops.map((op) => ({ ...op, fields: { ...op.fields } }));
    },
    saveCheckpoint: async (value) => {
      checkpoint = value;
    },
    clear: async () => {
      checkpoint = 0;
      outbox = [];
      rows.clear();
    },
  };
}

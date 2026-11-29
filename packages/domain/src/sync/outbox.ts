// SPDX-License-Identifier: AGPL-3.0-only
import {
  type BatchRequest,
  type BatchResponse,
  MAX_BATCH_ITEMS,
  type PullResponse,
  type SyncFields,
  type SyncRow,
} from "./protocol";

/**
 * The client side of sync as plain data and pure steps, so it runs and is tested the same on
 * every platform. The device keeps two things: the server's rows as last seen (`rows`) and the
 * local changes not yet confirmed (`outbox`). What the app shows is the rows with the outbox laid
 * over them (`materialize`), so a pull never overwrites a change the server has not seen yet.
 */

export interface OutboxOp {
  /** Local order. Ops reach the server in this order. */
  seq: number;
  entity: string;
  id: string;
  kind: "add" | "update" | "delete";
  /** For an update: the etag its fields are based on. Null while an earlier op on the row is unanswered. */
  etag: string | null;
  /** Add: every field. Update: the changed fields. Delete: none. */
  fields: SyncFields;
  /** True once the op has been in a push, so the server may already have applied it. */
  sent: boolean;
}

export interface SyncState {
  checkpoint: number;
  rows: Map<string, Map<string, SyncRow>>;
  outbox: OutboxOp[];
}

/** A row as the app shows it: the server's fields with local changes applied. */
export type ViewRow = SyncFields & { id: string; pending: boolean };

/** Rows whose stored copy changed, by entity, so the caller can write just those. */
export type Touched = Map<string, Set<string>>;

export interface PushBatch {
  entity: string;
  ops: OutboxOp[];
  request: Required<BatchRequest>;
}

export function emptyState(): SyncState {
  return { checkpoint: 0, rows: new Map(), outbox: [] };
}

function rowsOf(state: SyncState, entity: string): Map<string, SyncRow> {
  let rows = state.rows.get(entity);
  if (!rows) state.rows.set(entity, (rows = new Map()));
  return rows;
}

function touch(touched: Touched, entity: string, id: string): void {
  let ids = touched.get(entity);
  if (!ids) touched.set(entity, (ids = new Set()));
  ids.add(id);
}

function nextSeq(state: SyncState): number {
  return state.outbox.reduce((max, op) => Math.max(max, op.seq), 0) + 1;
}

/** The op a new local change may merge into: the row's last op, unless it is being sent right now. */
function pendingOp(state: SyncState, entity: string, id: string, inFlight: ReadonlySet<number>) {
  const ops = state.outbox.filter((op) => op.entity === entity && op.id === id);
  const last = ops.at(-1);
  return { last: last && !inFlight.has(last.seq) ? last : undefined, inFlight: ops.some((op) => inFlight.has(op.seq)) };
}

export function recordAdd(state: SyncState, entity: string, id: string, fields: SyncFields): void {
  if (rowsOf(state, entity).has(id) || state.outbox.some((op) => op.entity === entity && op.id === id)) {
    throw new Error(`${entity} ${id} already exists`);
  }
  state.outbox.push({ seq: nextSeq(state), entity, id, kind: "add", etag: null, fields: { ...fields }, sent: false });
}

export function recordUpdate(
  state: SyncState,
  entity: string,
  id: string,
  fields: SyncFields,
  inFlight: ReadonlySet<number> = new Set(),
): void {
  const { last, inFlight: busy } = pendingOp(state, entity, id, inFlight);
  if (last?.kind === "delete") throw new Error(`${entity} ${id} was deleted`);
  if (last) {
    last.fields = { ...last.fields, ...fields };
    return;
  }
  const base = rowsOf(state, entity).get(id);
  if (!base && !busy) throw new Error(`${entity} ${id} not found`);
  const etag = busy ? null : (base?.etag ?? null);
  state.outbox.push({ seq: nextSeq(state), entity, id, kind: "update", etag, fields: { ...fields }, sent: false });
}

export function recordDelete(
  state: SyncState,
  entity: string,
  id: string,
  inFlight: ReadonlySet<number> = new Set(),
): void {
  const { last, inFlight: busy } = pendingOp(state, entity, id, inFlight);
  if (last?.kind === "delete") return;
  if (last?.kind === "add" && !last.sent && !busy) {
    state.outbox = state.outbox.filter((op) => op !== last);
    return;
  }
  if (last) {
    Object.assign(last, { kind: "delete", etag: null, fields: {} });
    return;
  }
  if (!rowsOf(state, entity).has(id) && !busy) throw new Error(`${entity} ${id} not found`);
  state.outbox.push({ seq: nextSeq(state), entity, id, kind: "delete", etag: null, fields: {}, sent: false });
}

/** The rows the app shows for one entity, in id order (UUIDv7, so oldest first). */
export function materialize(state: SyncState, entity: string): ViewRow[] {
  const view = new Map<string, ViewRow>();
  for (const [id, { etag: _etag, ...fields }] of rowsOf(state, entity)) view.set(id, { ...fields, id, pending: false });
  for (const op of state.outbox) {
    if (op.entity !== entity) continue;
    if (op.kind === "delete") view.delete(op.id);
    else if (op.kind === "add") view.set(op.id, { ...op.fields, id: op.id, pending: true });
    else {
      const row = view.get(op.id);
      if (row) view.set(op.id, { ...row, ...op.fields, id: op.id, pending: true });
    }
  }
  return [...view.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
}

export function applyPull(state: SyncState, response: PullResponse): Touched {
  const touched: Touched = new Map();
  for (const [entity, upserts] of Object.entries(response.upserts)) {
    const rows = rowsOf(state, entity);
    for (const row of upserts) {
      rows.set(row.id, row);
      touch(touched, entity, row.id);
    }
  }
  for (const [entity, ids] of Object.entries(response.deletes)) {
    const rows = rowsOf(state, entity);
    for (const id of ids) {
      rows.delete(id);
      touch(touched, entity, id);
    }
  }
  state.checkpoint = response.checkpoint;
  return touched;
}

/**
 * The next push: unsent and sent ops alike, in local order, cut into one batch per run of the same
 * entity. Keeping the order means a row always reaches the server before a row that points at it.
 */
export function takeBatches(state: SyncState, inFlight: Set<number>): PushBatch[] {
  const batches: PushBatch[] = [];
  for (const op of [...state.outbox].sort((a, b) => a.seq - b.seq)) {
    if (inFlight.has(op.seq) || (op.kind === "update" && op.etag === null)) continue;
    let batch = batches.at(-1);
    if (!batch || batch.entity !== op.entity || batch.ops.length >= MAX_BATCH_ITEMS) {
      batch = { entity: op.entity, ops: [], request: { add: [], update: [], delete: [] } };
      batches.push(batch);
    }
    batch.ops.push(op);
    if (op.kind === "add") batch.request.add.push({ ...op.fields, id: op.id });
    else if (op.kind === "update") batch.request.update.push({ id: op.id, etag: op.etag ?? "", fields: op.fields });
    else batch.request.delete.push(op.id);
    op.sent = true;
    inFlight.add(op.seq);
  }
  return batches;
}

/** Fields of `fields` whose value differs from the row's. */
function changedFields(fields: SyncFields, row: SyncRow): SyncFields {
  return Object.fromEntries(Object.entries(fields).filter(([key, value]) => row[key] !== value));
}

function dropRow(state: SyncState, entity: string, id: string): void {
  rowsOf(state, entity).delete(id);
  state.outbox = state.outbox.filter((op) => !(op.entity === entity && op.id === id));
}

/** Folds the server's answer to one batch into the state. The ops must no longer be in flight. */
export function applyBatchResult(state: SyncState, batch: PushBatch, response: BatchResponse): Touched {
  const touched: Touched = new Map();
  const rows = rowsOf(state, batch.entity);
  for (const op of batch.ops) {
    const etag = response.id2etag[op.id];
    const error = response.id2error[op.id];
    if (!etag && !error) continue;
    touch(touched, batch.entity, op.id);
    if (etag) {
      state.outbox = state.outbox.filter((o) => o !== op);
      const base = rows.get(op.id);
      if (op.kind === "delete") rows.delete(op.id);
      else if (op.kind === "add" || base) rows.set(op.id, { ...base, ...op.fields, id: op.id, etag });
    } else if (error?.code === "conflict" && error.current) {
      // The client's changed fields win over the server's; the rest of the row is the server's.
      rows.set(op.id, error.current);
      op.etag = error.current.etag;
    } else if (error?.code === "exists" && error.current) {
      // A retried add the server already applied: what is left to send is what differs.
      rows.set(op.id, error.current);
      Object.assign(op, { kind: "update", etag: error.current.etag, fields: changedFields(op.fields, error.current) });
    } else if (error?.code === "invalid" && op.kind === "update") {
      state.outbox = state.outbox.filter((o) => o !== op);
    } else {
      // not_found, id_taken, an invalid add, or an answer without the row: the row is gone.
      dropRow(state, batch.entity, op.id);
    }
  }
  return touched;
}

/**
 * Merges each row's ops into one, oldest first, and gives updates waiting on an earlier op the
 * etag that op got. Run it only when nothing is in flight: after a push, and after loading.
 */
export function normalize(state: SyncState): void {
  const merged = new Map<string, OutboxOp>();
  for (const op of [...state.outbox].sort((a, b) => a.seq - b.seq)) {
    const key = `${op.entity}\u0000${op.id}`;
    const prev = merged.get(key);
    const next = prev ? mergeOps(prev, op) : { ...op };
    if (next) merged.set(key, next);
    else merged.delete(key);
  }
  state.outbox = [...merged.values()].filter((op) => {
    if (op.kind !== "update") return true;
    if (Object.keys(op.fields).length === 0) return false;
    op.etag ??= rowsOf(state, op.entity).get(op.id)?.etag ?? null;
    return op.etag !== null;
  });
}

function mergeOps(prev: OutboxOp, next: OutboxOp): OutboxOp | null {
  if (prev.kind === "delete") return prev;
  if (next.kind === "delete") {
    return prev.kind === "add" && !prev.sent ? null : { ...next, seq: prev.seq };
  }
  if (next.kind === "add") return prev;
  return { ...prev, fields: { ...prev.fields, ...next.fields }, etag: prev.etag ?? next.etag, sent: prev.sent || next.sent };
}

export function hasPending(state: SyncState): boolean {
  return state.outbox.length > 0;
}

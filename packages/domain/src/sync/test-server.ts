// SPDX-License-Identifier: AGPL-3.0-only
import type { SyncTransport } from "./engine";
import type { BatchResponse, PullResponse, SyncRow } from "./protocol";

/**
 * An in-memory server that follows the sync protocol, for the domain package's tests. The real
 * server (apps/api, src/sync) is tested against Postgres with the same engine.
 */
export function testServer(pullLimit = 3) {
  let counter = 0;
  const tables = new Map<string, Map<string, { row: SyncRow; deleted: boolean }>>();
  const table = (entity: string) => {
    let rows = tables.get(entity);
    if (!rows) tables.set(entity, (rows = new Map()));
    return rows;
  };
  const nextEtag = () => String(++counter);

  const pull = (checkpoint: number): PullResponse => {
    const changes = [...tables].flatMap(([entity, rows]) =>
      [...rows.values()].filter(({ row }) => Number(row.etag) > checkpoint).map((r) => ({ entity, ...r })),
    );
    changes.sort((a, b) => Number(a.row.etag) - Number(b.row.etag));
    const page = changes.slice(0, pullLimit);
    const response: PullResponse = { checkpoint: counter, more: changes.length > pullLimit, upserts: {}, deletes: {} };
    if (response.more) response.checkpoint = Number(page.at(-1)?.row.etag);
    for (const { entity, row, deleted } of page) {
      if (deleted) (response.deletes[entity] ??= []).push(row.id);
      else (response.upserts[entity] ??= []).push({ ...row });
    }
    return response;
  };

  const push: SyncTransport["push"] = async (entity, batch) => {
    const rows = table(entity);
    const response: BatchResponse = { id2etag: {}, id2error: {} };
    for (const { id, ...fields } of batch.add ?? []) {
      const existing = rows.get(id);
      if (existing?.deleted) response.id2error[id] = { code: "not_found" };
      else if (existing) response.id2error[id] = { code: "exists", current: { ...existing.row } };
      else {
        const row = { ...fields, id, etag: nextEtag() };
        rows.set(id, { row, deleted: false });
        response.id2etag[id] = row.etag;
      }
    }
    for (const { id, etag, fields } of batch.update ?? []) {
      const existing = rows.get(id);
      if (!existing || existing.deleted) response.id2error[id] = { code: "not_found" };
      else if (existing.row.etag !== etag) response.id2error[id] = { code: "conflict", current: { ...existing.row } };
      else {
        existing.row = { ...existing.row, ...fields, etag: nextEtag() };
        response.id2etag[id] = existing.row.etag;
      }
    }
    for (const id of batch.delete ?? []) {
      const existing = rows.get(id);
      if (!existing || existing.deleted) response.id2error[id] = { code: "not_found" };
      else {
        Object.assign(existing, { deleted: true, row: { id, etag: nextEtag() } });
        response.id2etag[id] = existing.row.etag;
      }
    }
    return response;
  };

  return {
    tables,
    /** Another device's write, straight on the server. */
    edit(entity: string, id: string, fields: Record<string, unknown>) {
      const existing = table(entity).get(id);
      if (!existing) throw new Error("no such row");
      existing.row = { ...existing.row, ...fields, etag: nextEtag() };
    },
    remove(entity: string, id: string) {
      const existing = table(entity).get(id);
      if (existing) Object.assign(existing, { deleted: true, row: { id, etag: nextEtag() } });
    },
    live(entity: string) {
      return [...table(entity).values()].filter((r) => !r.deleted).map((r) => r.row);
    },
    transport: { pull: async (checkpoint) => pull(checkpoint), push } satisfies SyncTransport,
  };
}

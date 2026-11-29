// SPDX-License-Identifier: AGPL-3.0-only
import type { BatchResponse, PullResponse, batchRequestSchema } from "@pluthos/domain";
import type { z } from "zod";
import type { PrismaClient } from "../lib/db";
import type { SyncEntity } from "./entity";
import {
  changesSince,
  currentCounter,
  deleteRow,
  findOwn,
  insertRow,
  type StoredRow,
  takeChangeNumbers,
  toWire,
  updateRow,
} from "./store";

/**
 * Everything after `checkpoint`, oldest change first, at most `limit` rows. All tables are read in
 * one snapshot (repeatable read), so a batch committing meanwhile is seen whole or not at all.
 */
export function pullChanges(
  prisma: PrismaClient,
  entities: SyncEntity[],
  ownerId: string,
  checkpoint: number,
  limit: number,
): Promise<PullResponse> {
  return prisma.$transaction(
    async (tx) => {
      const counter = await currentCounter(tx, ownerId);
      const changes: { entity: string; row: StoredRow }[] = [];
      for (const entity of entities) {
        for (const row of await changesSince(tx, entity, ownerId, checkpoint, limit + 1)) changes.push({ entity: entity.name, row });
      }
      changes.sort((a, b) => (BigInt(a.row.etag) < BigInt(b.row.etag) ? -1 : 1));
      const page = changes.slice(0, limit);
      const more = changes.length > limit;
      const response: PullResponse = {
        checkpoint: more ? Number(page.at(-1)?.row.etag) : counter,
        more,
        upserts: {},
        deletes: {},
      };
      for (const { entity, row } of page) {
        if (row.deleted) (response.deletes[entity] ??= []).push(row.id);
        else (response.upserts[entity] ??= []).push(toWire(row));
      }
      return response;
    },
    { isolationLevel: "RepeatableRead" },
  );
}

type Batch = z.output<typeof batchRequestSchema>;

/**
 * Applies one entity's batch for the signed-in user in a single transaction. Items whose fields
 * fail the entity's schema are answered `invalid` and the rest still apply.
 */
export async function applyBatch(prisma: PrismaClient, entity: SyncEntity, ownerId: string, batch: Batch): Promise<BatchResponse> {
  const response: BatchResponse = { id2etag: {}, id2error: {} };
  const adds: { id: string; fields: Record<string, unknown> }[] = [];
  const updates: { id: string; etag: string; fields: Record<string, unknown> }[] = [];
  for (const { id, ...fields } of batch.add) {
    const parsed = entity.fields.safeParse(fields);
    if (parsed.success) adds.push({ id, fields: parsed.data });
    else response.id2error[id] = { code: "invalid" };
  }
  const partial = entity.fields.partial();
  for (const { id, etag, fields } of batch.update) {
    const parsed = partial.safeParse(fields);
    if (parsed.success && Object.keys(parsed.data).length > 0) updates.push({ id, etag, fields: parsed.data });
    else response.id2error[id] = { code: "invalid" };
  }
  const count = adds.length + updates.length + batch.delete.length;
  if (count === 0) return response;

  await prisma.$transaction(
    async (tx) => {
      let next = (await takeChangeNumbers(tx, ownerId, count)) - BigInt(count) + 1n;
      for (const { id, fields } of adds) {
        const etag = next++;
        if (await insertRow(tx, entity, ownerId, id, etag, fields)) {
          response.id2etag[id] = String(etag);
          continue;
        }
        const own = await findOwn(tx, entity, ownerId, id);
        if (!own) response.id2error[id] = { code: "id_taken" };
        else if (own.deleted) response.id2error[id] = { code: "not_found" };
        else response.id2error[id] = { code: "exists", current: toWire(own) };
      }
      for (const { id, etag: base, fields } of updates) {
        const etag = next++;
        if (await updateRow(tx, entity, ownerId, id, base, etag, fields)) {
          response.id2etag[id] = String(etag);
          continue;
        }
        const own = await findOwn(tx, entity, ownerId, id);
        response.id2error[id] = own && !own.deleted ? { code: "conflict", current: toWire(own) } : { code: "not_found" };
      }
      for (const id of batch.delete) {
        const etag = next++;
        if (await deleteRow(tx, entity, ownerId, id, etag)) response.id2etag[id] = String(etag);
        else response.id2error[id] = { code: "not_found" };
      }
    },
    { timeout: 15_000 },
  );
  return response;
}

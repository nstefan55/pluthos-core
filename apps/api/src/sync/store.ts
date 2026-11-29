// SPDX-License-Identifier: AGPL-3.0-only
import type { SyncRow } from "@pluthos/domain";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace";
import type { ColumnType, SyncEntity } from "./entity";

/**
 * The SQL behind sync, shared by every entity. Table and column names come from the entity
 * definitions (checked by `defineEntity`); every value is a bound parameter; every statement is
 * scoped to the owner.
 */

const CAST: Record<ColumnType, string> = {
  text: "text",
  uuid: "uuid",
  boolean: "boolean",
  int: "integer",
  bigint: "bigint",
  decimal: "numeric",
};

export interface StoredRow extends SyncRow {
  deleted: boolean;
}

function selectList(entity: SyncEntity): string {
  const fields = Object.entries(entity.columns).map(([key, { column, type }]) =>
    type === "bigint" || type === "decimal" ? `"${column}"::text AS "${key}"` : `"${column}" AS "${key}"`,
  );
  return ['"id"::text AS "id"', '"etag"::text AS "etag"', '"deleted"', ...fields].join(", ");
}

/** The row as the client sees it: `deleted` only decides whether it goes out as an upsert or a delete. */
export function toWire(row: StoredRow): SyncRow {
  const wire: SyncRow = { ...row };
  delete wire.deleted;
  return wire;
}

/** The fields an entity's schema accepted, as columns, casts and parameters. */
function columnValues(entity: SyncEntity, fields: Record<string, unknown>) {
  return Object.entries(entity.columns)
    .filter(([key]) => key in fields)
    .map(([key, { column, type }]) => ({ column, cast: CAST[type], value: fields[key] ?? null }));
}

export function changesSince(tx: TransactionClient, entity: SyncEntity, ownerId: string, after: number, limit: number) {
  return tx.$queryRawUnsafe<StoredRow[]>(
    `SELECT ${selectList(entity)} FROM "${entity.table}"
     WHERE "owner_id" = $1::uuid AND "etag" > $2::bigint ORDER BY "etag" LIMIT $3`,
    ownerId,
    String(after),
    limit,
  );
}

export async function findOwn(tx: TransactionClient, entity: SyncEntity, ownerId: string, id: string) {
  const rows = await tx.$queryRawUnsafe<StoredRow[]>(
    `SELECT ${selectList(entity)} FROM "${entity.table}" WHERE "owner_id" = $1::uuid AND "id" = $2::uuid`,
    ownerId,
    id,
  );
  return rows[0];
}

/** Inserts a new row. False when the id already exists, for this user or another. */
export async function insertRow(
  tx: TransactionClient,
  entity: SyncEntity,
  ownerId: string,
  id: string,
  etag: bigint,
  fields: Record<string, unknown>,
): Promise<boolean> {
  const values = columnValues(entity, fields);
  const columns = values.map((v) => `, "${v.column}"`).join("");
  const params = values.map((v, i) => `, $${i + 4}::${v.cast}`).join("");
  const inserted = await tx.$queryRawUnsafe<unknown[]>(
    `INSERT INTO "${entity.table}" ("id", "owner_id", "etag", "deleted", "updated_at"${columns})
     VALUES ($1::uuid, $2::uuid, $3::bigint, false, now()${params}) ON CONFLICT ("id") DO NOTHING RETURNING "id"`,
    id,
    ownerId,
    String(etag),
    ...values.map((v) => v.value),
  );
  return inserted.length === 1;
}

/** Applies changed fields if the row is live and still at `baseEtag`. False otherwise. */
export async function updateRow(
  tx: TransactionClient,
  entity: SyncEntity,
  ownerId: string,
  id: string,
  baseEtag: string,
  etag: bigint,
  fields: Record<string, unknown>,
): Promise<boolean> {
  const values = columnValues(entity, fields);
  const sets = values.map((v, i) => `, "${v.column}" = $${i + 5}::${v.cast}`).join("");
  const updated = await tx.$queryRawUnsafe<unknown[]>(
    `UPDATE "${entity.table}" SET "etag" = $1::bigint, "updated_at" = now()${sets}
     WHERE "owner_id" = $2::uuid AND "id" = $3::uuid AND "etag" = $4::bigint AND NOT "deleted" RETURNING "id"`,
    String(etag),
    ownerId,
    id,
    baseEtag,
    ...values.map((v) => v.value),
  );
  return updated.length === 1;
}

/** Marks a live row deleted. The row stays as a tombstone so other devices hear of the delete. */
export async function deleteRow(tx: TransactionClient, entity: SyncEntity, ownerId: string, id: string, etag: bigint) {
  const deleted = await tx.$queryRawUnsafe<unknown[]>(
    `UPDATE "${entity.table}" SET "deleted" = true, "etag" = $1::bigint, "updated_at" = now()
     WHERE "owner_id" = $2::uuid AND "id" = $3::uuid AND NOT "deleted" RETURNING "id"`,
    String(etag),
    ownerId,
    id,
  );
  return deleted.length === 1;
}

/**
 * Takes the user's next `count` change numbers and returns the last one. The row lock this takes
 * lasts until the transaction ends, so two batches for one user commit one after the other.
 */
export async function takeChangeNumbers(tx: TransactionClient, ownerId: string, count: number): Promise<bigint> {
  const rows = await tx.$queryRawUnsafe<{ counter: string }[]>(
    `INSERT INTO "sync_state" ("user_id", "counter") VALUES ($1::uuid, $2::bigint)
     ON CONFLICT ("user_id") DO UPDATE SET "counter" = "sync_state"."counter" + EXCLUDED."counter"
     RETURNING "counter"::text AS "counter"`,
    ownerId,
    String(count),
  );
  return BigInt(rows[0]?.counter ?? "0");
}

export async function currentCounter(tx: TransactionClient, ownerId: string): Promise<number> {
  const rows = await tx.$queryRawUnsafe<{ counter: string }[]>(
    `SELECT "counter"::text AS "counter" FROM "sync_state" WHERE "user_id" = $1::uuid`,
    ownerId,
  );
  return Number(rows[0]?.counter ?? "0");
}

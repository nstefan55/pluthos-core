// SPDX-License-Identifier: AGPL-3.0-only
import type { z } from "zod";

/** How a field is stored. Bigint (money in minor units) and decimal travel as exact strings. */
export type ColumnType = "text" | "uuid" | "boolean" | "int" | "bigint" | "decimal";

/**
 * A table that syncs. Its migration gives it, besides its own columns: `id uuid primary key`,
 * `owner_id uuid` (the user), `etag bigint`, `deleted boolean`, `updated_at timestamptz` and an
 * index on `(owner_id, etag)`. The sync code adds the owner to every query itself, so an entity
 * cannot forget it.
 */
export interface SyncEntity {
  /** The name on the wire and in `/batch/{name}`. */
  name: string;
  table: string;
  /** The fields a client writes: wire name → column. Everything else is the server's. */
  columns: Record<string, { column: string; type: ColumnType }>;
  /** Checks an add's fields; an update checks the same schema with every field optional. */
  fields: z.ZodObject;
}

const SQL_NAME = /^[a-z][a-z0-9_]*$/;
const WIRE_NAME = /^[a-z][a-zA-Z0-9]*$/;
const SERVER_COLUMNS = ["id", "etag", "deleted", "owner_id", "updated_at"];

/** Checks the names once, at start-up, because they are written into SQL (values never are). */
export function defineEntity(entity: SyncEntity): SyncEntity {
  if (!WIRE_NAME.test(entity.name) || !SQL_NAME.test(entity.table)) throw new Error(`Bad sync entity ${entity.name}`);
  for (const [key, { column }] of Object.entries(entity.columns)) {
    if (!WIRE_NAME.test(key) || !SQL_NAME.test(column)) throw new Error(`Bad column ${entity.name}.${key}`);
    if (SERVER_COLUMNS.includes(column) || key === "etag" || key === "id") {
      throw new Error(`${entity.name}.${key} uses a name the sync code owns`);
    }
  }
  return entity;
}

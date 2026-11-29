// SPDX-License-Identifier: AGPL-3.0-only
import { z } from "zod";

/**
 * The sync protocol between the app and the server (project spec, API & sync; TickTick research
 * §15). Reads: `GET /api/v1/sync?checkpoint=N` returns every change after N. Writes:
 * `POST /api/v1/batch/{entity}` with `{ add, update, delete }` returns `{ id2etag, id2error }`.
 *
 * Every synced row carries an `etag`: the user's change number at the row's last write. Change
 * numbers only grow, so "everything after checkpoint N" is "every row whose etag is above N".
 */

/** The most rows one batch request may carry, across add, update and delete. */
export const MAX_BATCH_ITEMS = 100;

/** UUIDv7 in canonical lowercase form. Synced rows are created with one, on the device that made them. */
export const uuidV7Schema = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/, "Not a UUIDv7");

/** Position in a user's change history. 0 means nothing seen yet, so a pull from 0 is the full state. */
export const checkpointSchema = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);

/** A row's version as the client sees it: an opaque string of digits. */
export const etagSchema = z.string().regex(/^[1-9][0-9]{0,15}$/, "Not an etag");

/** One live row on the wire: id, etag and the entity's own fields (checked by the entity's schema). */
export const syncRowSchema = z.looseObject({ id: uuidV7Schema, etag: etagSchema });
export type SyncRow = z.infer<typeof syncRowSchema>;

/** Field values written by the client: everything except id, etag and the server's own columns. */
export type SyncFields = Record<string, unknown>;

export const pullResponseSchema = z.object({
  /** Pass this back as `checkpoint` on the next pull. */
  checkpoint: checkpointSchema,
  /** True when the server stopped early; pull again right away from the new checkpoint. */
  more: z.boolean(),
  upserts: z.record(z.string(), z.array(syncRowSchema)),
  deletes: z.record(z.string(), z.array(uuidV7Schema)),
});
export type PullResponse = z.infer<typeof pullResponseSchema>;

/**
 * A batch for one entity. `add` carries the full fields and the new row's id; `update` carries
 * only the changed fields and the etag they were based on; `delete` carries ids only, because a
 * delete always wins.
 */
export const batchRequestSchema = z
  .object({
    add: z.array(z.looseObject({ id: uuidV7Schema })).default([]),
    update: z.array(z.object({ id: uuidV7Schema, etag: etagSchema, fields: z.record(z.string(), z.unknown()) })).default([]),
    delete: z.array(uuidV7Schema).default([]),
  })
  .refine((batch) => batch.add.length + batch.update.length + batch.delete.length <= MAX_BATCH_ITEMS, {
    message: `At most ${MAX_BATCH_ITEMS} items per batch`,
  })
  .refine(
    (batch) => {
      const ids = [...batch.add.map((a) => a.id), ...batch.update.map((u) => u.id), ...batch.delete];
      return new Set(ids).size === ids.length;
    },
    { message: "Each id may appear only once per batch" },
  );
export type BatchRequest = z.input<typeof batchRequestSchema>;

/**
 * Why one item of a batch was not applied.
 * - `conflict`: the row changed since the etag the client sent; `current` is the row now.
 * - `exists`: an add for a row the user already has (a retried add); `current` is the row now.
 * - `not_found`: no such live row for this user (deleted, never made, or someone else's).
 * - `id_taken`: an add whose id another user's row already has.
 * - `invalid`: the fields failed the entity's schema.
 */
export const syncErrorCodeSchema = z.enum(["conflict", "exists", "not_found", "id_taken", "invalid"]);
export type SyncErrorCode = z.infer<typeof syncErrorCodeSchema>;

export const batchResponseSchema = z.object({
  id2etag: z.record(z.string(), etagSchema),
  id2error: z.record(z.string(), z.object({ code: syncErrorCodeSchema, current: syncRowSchema.optional() })),
});
export type BatchResponse = z.infer<typeof batchResponseSchema>;

/**
 * A new UUIDv7 (RFC 9562): 48 bits of Unix milliseconds, then random bits. The caller supplies
 * the random bytes, because each platform has its own secure source.
 */
export function uuidV7(randomBytes: (count: number) => Uint8Array, now: number = Date.now()): string {
  const bytes = new Uint8Array(16);
  bytes.set(randomBytes(10).subarray(0, 10), 6);
  let time = now;
  for (let i = 5; i >= 0; i--) {
    bytes[i] = time % 256;
    time = Math.floor(time / 256);
  }
  bytes[6] = 0x70 | ((bytes[6] ?? 0) & 0x0f);
  bytes[8] = 0x80 | ((bytes[8] ?? 0) & 0x3f);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

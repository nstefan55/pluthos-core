// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The sync routes against a real Postgres, with a table made only for this test (no real table
 * syncs yet). Needs TEST_DATABASE_URL like the other database tests; skipped without it.
 */
import { batchResponseSchema, pullResponseSchema, SyncEngine, memoryStorage, type SyncTransport } from "@pluthos/domain";
import { env as workerEnv } from "cloudflare:workers";
import { v7 as uuidv7 } from "uuid";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { createApp } from "../app";
import type { Env } from "../env";
import { createPrisma } from "../lib/db";
import { defineEntity } from "./entity";

const DATABASE_URL = (workerEnv as unknown as { TEST_DATABASE_URL: string }).TEST_DATABASE_URL || undefined;
const ORIGIN = "http://localhost:8081";
const env: Env = {
  DATABASE_URL,
  BETTER_AUTH_SECRET: `test-${crypto.randomUUID()}`,
  BETTER_AUTH_URL: "http://localhost:8787",
  TRUSTED_ORIGINS: ORIGIN,
  ENCRYPTION_KEK: btoa(String.fromCharCode(...new Uint8Array(32).fill(1))),
};

const item = defineEntity({
  name: "item",
  table: "sync_test_item",
  columns: {
    label: { column: "label", type: "text" },
    amountMinor: { column: "amount_minor", type: "bigint" },
    done: { column: "done", type: "boolean" },
  },
  fields: z.object({
    label: z.string().min(1).max(100),
    amountMinor: z.string().regex(/^-?[0-9]{1,18}$/).nullable().optional(),
    done: z.boolean().optional(),
  }),
});

const app = createApp({ syncEntities: { item }, pullLimit: 3 });

function request(path: string, cookie: string, init: RequestInit = {}) {
  return app.request(path, { ...init, headers: { Origin: ORIGIN, Cookie: cookie, ...init.headers } }, env);
}
const post = (path: string, body: unknown, cookie: string) =>
  request(path, cookie, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

async function pull(cookie: string, checkpoint = 0) {
  const response = await request(`/api/v1/sync?checkpoint=${checkpoint}`, cookie);
  expect(response.status).toBe(200);
  return pullResponseSchema.parse(await response.json());
}
async function batch(cookie: string, body: unknown) {
  const response = await post("/api/v1/batch/item", body, cookie);
  expect(response.status).toBe(200);
  return batchResponseSchema.parse(await response.json());
}

/** Pulls page after page until the server has nothing more. */
async function pullAll(cookie: string, from = 0) {
  const ids: string[] = [];
  let checkpoint = from;
  let pages = 0;
  for (let more = true; more; pages++) {
    const page = await pull(cookie, checkpoint);
    ids.push(...(page.upserts.item ?? []).map((r) => r.id));
    ({ checkpoint, more } = page);
  }
  return { ids, checkpoint, pages };
}

function transport(cookie: string): SyncTransport {
  return { pull: (checkpoint) => pull(cookie, checkpoint), push: (_entity, body) => batch(cookie, body) };
}

describe.skipIf(!DATABASE_URL)("sync against Postgres", () => {
  const prisma = createPrisma(DATABASE_URL ?? "");
  const stamp = Date.now();
  const emails = [`sync-a-${stamp}@example.com`, `sync-b-${stamp}@example.com`];
  let alice = "";
  let bob = "";

  beforeAll(async () => {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "sync_test_item" (
      "id" uuid PRIMARY KEY, "owner_id" uuid NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "etag" bigint NOT NULL, "deleted" boolean NOT NULL DEFAULT false, "updated_at" timestamptz NOT NULL DEFAULT now(),
      "label" text NOT NULL, "amount_minor" bigint, "done" boolean NOT NULL DEFAULT false)`);
    const cookies = [];
    for (const email of emails) {
      const response = await app.request(
        "/api/auth/sign-up/email",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Origin: ORIGIN },
          body: JSON.stringify({ email, password: "correct horse battery staple", name: "Sync Test" }),
        },
        env,
      );
      expect(response.status).toBe(200);
      cookies.push(response.headers.getSetCookie().map((c) => c.split(";")[0]).join("; "));
    }
    [alice = "", bob = ""] = cookies;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email: { in: emails } } });
    await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "sync_test_item"`);
    await prisma.$disconnect();
  });

  it("refuses requests without a session", async () => {
    expect((await app.request("/api/v1/sync", {}, env)).status).toBe(401);
    expect((await post("/api/v1/batch/item", { add: [] }, "")).status).toBe(401);
  });

  it("refuses a write from an untrusted origin or that isn't JSON", async () => {
    const foreign = await request("/api/v1/batch/item", alice, {
      method: "POST",
      headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
      body: "{}",
    });
    expect(foreign.status).toBe(403);
    const form = await request("/api/v1/batch/item", alice, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "{}" });
    expect(form.status).toBe(415);
  });

  it("answers 404 for an unknown entity and 400 for a malformed batch", async () => {
    expect((await post("/api/v1/batch/nope", { add: [] }, alice)).status).toBe(404);
    expect((await post("/api/v1/batch/item", { add: [{ id: "not-a-uuid", label: "x" }] }, alice)).status).toBe(400);
    const id = uuidv7();
    expect((await post("/api/v1/batch/item", { add: [{ id, label: "x" }], delete: [id] }, alice)).status).toBe(400);
    expect((await request("/api/v1/sync?checkpoint=-1", alice)).status).toBe(400);
  });

  it("adds, updates and deletes, and a pull after a checkpoint returns just the changes", async () => {
    const start = (await pullAll(alice)).checkpoint;
    const [rent, food] = [uuidv7(), uuidv7()];
    const added = await batch(alice, { add: [{ id: rent, label: "Rent", amountMinor: "-50000" }, { id: food, label: "Food" }] });
    expect(Object.keys(added.id2etag).sort()).toEqual([rent, food].sort());

    const first = await pull(alice, start);
    expect(first.upserts.item).toEqual([
      { id: rent, etag: added.id2etag[rent], label: "Rent", amountMinor: "-50000", done: false },
      { id: food, etag: added.id2etag[food], label: "Food", amountMinor: null, done: false },
    ]);

    const updated = await batch(alice, { update: [{ id: rent, etag: added.id2etag[rent], fields: { done: true } }], delete: [food] });
    expect(updated.id2error).toEqual({});
    const second = await pull(alice, first.checkpoint);
    expect(second.upserts.item).toEqual([{ id: rent, etag: updated.id2etag[rent], label: "Rent", amountMinor: "-50000", done: true }]);
    expect(second.deletes.item).toEqual([food]);
    expect(second.checkpoint).toBeGreaterThan(first.checkpoint);
  });

  it("answers a stale etag with the current row, and a deleted row with not_found", async () => {
    const id = uuidv7();
    const added = await batch(alice, { add: [{ id, label: "Phone" }] });
    const etag = added.id2etag[id];
    await batch(alice, { update: [{ id, etag, fields: { label: "Phone, new" } }] });

    const stale = await batch(alice, { update: [{ id, etag, fields: { done: true } }] });
    expect(stale.id2error[id]).toEqual({ code: "conflict", current: expect.objectContaining({ id, label: "Phone, new", done: false }) });

    await batch(alice, { delete: [id] });
    const gone = await batch(alice, { update: [{ id, etag: stale.id2error[id]?.current?.etag, fields: { done: true } }], add: [] });
    expect(gone.id2error[id]).toEqual({ code: "not_found" });
    expect((await batch(alice, { delete: [id] })).id2error[id]).toEqual({ code: "not_found" });
  });

  it("answers a retried add with the row it already made", async () => {
    const id = uuidv7();
    await batch(alice, { add: [{ id, label: "Coffee" }] });
    const again = await batch(alice, { add: [{ id, label: "Coffee" }] });
    expect(again.id2error[id]).toEqual({ code: "exists", current: expect.objectContaining({ id, label: "Coffee" }) });
  });

  it("applies the valid items of a batch and answers invalid for the rest", async () => {
    const [good, bad] = [uuidv7(), uuidv7()];
    const result = await batch(alice, { add: [{ id: good, label: "Gym" }, { id: bad, label: "" }] });
    expect(Object.keys(result.id2etag)).toEqual([good]);
    expect(result.id2error[bad]).toEqual({ code: "invalid" });
    const empty = await batch(alice, { update: [{ id: good, etag: result.id2etag[good], fields: {} }] });
    expect(empty.id2error[good]).toEqual({ code: "invalid" });
  });

  it("keeps each user's rows to that user", async () => {
    const id = uuidv7();
    const added = await batch(alice, { add: [{ id, label: "Alice's secret" }] });
    const bobsView = await pull(bob);
    expect(JSON.stringify(bobsView)).not.toContain(id);

    const attempt = await batch(bob, { update: [{ id, etag: added.id2etag[id], fields: { label: "Bob was here" } }] });
    expect(attempt.id2error[id]).toEqual({ code: "not_found" });
    expect((await batch(bob, { delete: [id] })).id2error[id]).toEqual({ code: "not_found" });
    expect((await batch(bob, { add: [{ id, label: "Bob's copy" }] })).id2error[id]).toEqual({ code: "id_taken" });

    const alicesView = await pull(alice, Number(added.id2etag[id]) - 1);
    expect(alicesView.upserts.item?.[0]).toEqual(expect.objectContaining({ id, label: "Alice's secret" }));
  });

  it("pages through many changes without missing or repeating one", async () => {
    const start = (await pullAll(bob)).checkpoint;
    const ids = Array.from({ length: 7 }, () => uuidv7());
    await batch(bob, { add: ids.map((id, i) => ({ id, label: `Item ${i}` })) });
    const { ids: seen, pages } = await pullAll(bob, start);
    expect(seen).toEqual(ids);
    expect(pages).toBe(3);
  });

  it("gives every write its own change number when two batches arrive at once", async () => {
    const start = (await pullAll(bob)).checkpoint;
    const left = Array.from({ length: 5 }, () => uuidv7());
    const right = Array.from({ length: 5 }, () => uuidv7());
    const [a, b] = await Promise.all([
      batch(bob, { add: left.map((id) => ({ id, label: "left" })) }),
      batch(bob, { add: right.map((id) => ({ id, label: "right" })) }),
    ]);
    const etags = [...Object.values(a.id2etag), ...Object.values(b.id2etag)];
    expect(new Set(etags).size).toBe(10);

    const { ids: seen } = await pullAll(bob, start);
    expect(seen.sort()).toEqual([...left, ...right].sort());
  });

  it("keeps two devices of one user in step through the app's sync engine", async () => {
    const newId = () => uuidv7();
    const phone = await SyncEngine.open(memoryStorage(), transport(alice), newId);
    const laptop = await SyncEngine.open(memoryStorage(), transport(alice), newId);
    await Promise.all([phone.sync(), laptop.sync()]);

    const id = await phone.add("item", { label: "Netflix", amountMinor: "-1299" });
    await phone.sync();
    await laptop.sync();
    expect(laptop.rows("item").find((r) => r.id === id)).toEqual({ id, label: "Netflix", amountMinor: "-1299", done: false, pending: false });

    await laptop.update("item", id, { amountMinor: "-1499" });
    await phone.update("item", id, { label: "Netflix, family" });
    await laptop.sync();
    await phone.sync();
    await laptop.sync();
    const expected = { id, label: "Netflix, family", amountMinor: "-1499", done: false, pending: false };
    expect(phone.rows("item").find((r) => r.id === id)).toEqual(expected);
    expect(laptop.rows("item").find((r) => r.id === id)).toEqual(expected);

    await laptop.remove("item", id);
    await laptop.sync();
    await phone.sync();
    expect(phone.rows("item").some((r) => r.id === id)).toBe(false);
  });
});

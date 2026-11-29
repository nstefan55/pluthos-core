# Sync skeleton

**Version:** 0.6.0 · **Date:** 2026-11-29 · **Scope:** implementation plan Phase 1 "Sync skeleton:
local store, checkpoint read, batch write, `etag` per row"

This note is for anyone adding a table that syncs (Phase 2 starts with accounts, wallets and
transactions), or a screen that shows or edits synced data. It explains how sync works, how to
add an entity, and what is easy to break.

## How it works

Each device keeps two things: the server's rows as it last saw them, and an **outbox** of local
changes the server has not confirmed. The app always shows the rows with the outbox laid over
them, so edits appear at once, work offline and survive a restart.

A sync **pushes** the outbox, then **pulls** everything that changed since the device's
**checkpoint**:

| Step | Request | Answer |
| ---- | ------- | ------ |
| Push | `POST /api/v1/batch/{entity}` with `{ add: [rows], update: [{ id, etag, fields }], delete: [ids] }` | `{ id2etag, id2error }` |
| Pull | `GET /api/v1/sync?checkpoint=N` | `{ checkpoint, more, upserts: { entity: [rows] }, deletes: { entity: [ids] } }` |

- Every user has one **change counter** (`sync_state`). Each write takes the next number, and the
  row's `etag` is that number. "Everything after checkpoint N" is "every row whose etag is above
  N". A batch takes its numbers while holding the user's counter row lock, so a user's writes
  commit in number order and a pull never skips one.
- A pull reads every synced table in one snapshot and returns at most 500 rows; `more: true`
  means pull again from the new checkpoint.
- Deletes are **tombstones** (`deleted = true`), so other devices hear about them.
- Ids are **UUIDv7 made on the device** (decisions log, 2026-11-29 "Sync"). The server checks
  the format and answers `id_taken` if another user's row already has the id.

### What the server answers per item

| `id2error` code | Meaning | What the device does |
| --------------- | ------- | -------------------- |
| `conflict` + `current` | The row changed since the etag sent | Keeps its changed fields on top of `current` and sends again |
| `exists` + `current` | An add the server already applied (the reply was lost) | Sends only the fields that differ, as an update |
| `not_found` | Deleted, never made, or someone else's | Drops its change and the row |
| `id_taken` | Another user's row has this id | Drops the add |
| `invalid` | The fields fail the entity's schema | Drops that change |

On a conflict the device's changed fields win and the server's other fields stay. A delete
always wins and carries no etag.

## Where the code is

| Part | Files |
| ---- | ----- |
| Protocol (shared) | `packages/domain/src/sync/protocol.ts` |
| Client logic (shared, tested) | `packages/domain/src/sync/outbox.ts`, `engine.ts` |
| Server | `apps/api/src/sync/` — `entity.ts`, `entities.ts` (registry), `store.ts` (SQL), `sync.ts`, `routes.ts` |
| App | `apps/mobile/src/lib/sync/` — `sync-provider.tsx`, `device-store.ts` (SQLite), `device-store.web.ts` (IndexedDB), `transport.ts` |

## Adding a synced table

1. **Field schema in `@pluthos/domain`**, so the app and the server check the same thing. Money is
   an integer string (minor units), never a number.
2. **Migration** (`pnpm --filter @pluthos/api db:migrate`). Besides its own columns the table has:

   ```sql
   "id" uuid PRIMARY KEY,                -- made on the device
   "owner_id" uuid NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
   "etag" bigint NOT NULL,
   "deleted" boolean NOT NULL DEFAULT false,
   "updated_at" timestamptz NOT NULL DEFAULT now()
   -- and: CREATE INDEX ON "<table>" ("owner_id", "etag");
   ```

   Columns a client may leave out need a database default or must be nullable.
3. **Registry entry** in `apps/api/src/sync/entities.ts`:

   ```ts
   wallet: defineEntity({
     name: "wallet",
     table: "wallet",
     columns: {
       name: { column: "name", type: "text" },
       currency: { column: "currency", type: "text" },
     },
     fields: walletFieldsSchema, // from @pluthos/domain
   }),
   ```

   Column types: `text`, `uuid`, `boolean`, `int`, `bigint` and `decimal` (the last two travel
   as exact strings). The routes, the counter and the owner checks need nothing more.
4. **In the app**, read and write through the engine, never with `fetch`:

   ```tsx
   const wallets = useSyncedRows("wallet");          // [{ id, name, currency, pending }]
   const { engine } = useSync();
   await engine?.add("wallet", { name: "Cash", currency: "EUR" });
   await engine?.update("wallet", id, { name: "Wallet" });
   await engine?.remove("wallet", id);
   ```

   `pending: true` means the server has not confirmed the change yet (for the "pending" clock in
   design system §10).

## When the app syncs

On start, when the device comes back online, when the app returns to the foreground, one second
after the last local write, and every five minutes while open. Signing out closes the engine and
clears the device store; when a different user signs in on the device, the store starts empty.

## Things that are easy to break

- **Keep the counter row lock** (`takeChangeNumbers`). With a Postgres sequence instead, a batch
  holding number 8 can commit after one holding 9; a device that pulled in between moves its
  checkpoint to 9 and never sees 8.
- **Keep the repeatable-read transaction** in `pullChanges`. Reading tables one after another
  without it can see half of a batch.
- **Never take an owner from the client.** `store.ts` adds `owner_id` to every statement; keep new
  SQL there.
- **A reference column must point at the same user's row.** Nothing checks this yet, because no
  table references another. Add the check with the first table that does (a transaction's
  `walletId`), or one user could attach a row to another user's wallet.
- **Warn before signing out with unsent changes.** Sign-out clears the store, so changes still in
  the outbox are lost. Add the warning in Phase 2, when there is something to lose.
- **The engine's `rows()` returns the same array until something changes.** `useSyncedRows`
  depends on that (`useSyncExternalStore`). Building a new array on every call makes React loop.
- **Push order matters.** Batches follow the local order, cut into runs of one entity, so a
  wallet reaches the server before a transaction that points at it. Don't regroup them by entity.

## Checked

In the tests: 14 domain tests (the engine against an in-memory server) and 11 API tests against
Postgres, including two devices through the real routes, concurrent batches, paging and owner
isolation; the owner, etag, counter and origin checks were mutation-checked. In Chromium, through
a temporary table and screen: offline edits queue in IndexedDB and sync on reconnect, a second
browser sees them, a delete spreads, and sign-out empties the store.

## Not done yet

No real table syncs (Phase 2). Not tried on Android, native iOS or the iPhone home-screen app.
Tombstones are never purged. One item that fails a database constraint fails its whole batch.

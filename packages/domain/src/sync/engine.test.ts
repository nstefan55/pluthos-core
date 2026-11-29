// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from "vitest";
import { memoryStorage, SyncEngine, type SyncTransport } from "./engine";
import { uuidV7, uuidV7Schema } from "./protocol";
import { testServer } from "./test-server";

let clock = Date.UTC(2026, 10, 29);
const random = (n: number) => Uint8Array.from({ length: n }, () => Math.floor(Math.random() * 256));
const newId = () => uuidV7(random, clock++);

async function device(transport: SyncTransport, storage = memoryStorage()) {
  return { storage, engine: await SyncEngine.open(storage, transport, newId) };
}

/** A transport that can be cut off, like a phone in a tunnel. */
function flaky(inner: SyncTransport) {
  const state = { offline: false, dropReply: false };
  const transport: SyncTransport = {
    pull: async (checkpoint) => {
      if (state.offline) throw new Error("offline");
      return inner.pull(checkpoint);
    },
    push: async (entity, batch) => {
      if (state.offline) throw new Error("offline");
      const response = await inner.push(entity, batch);
      if (state.dropReply) {
        state.dropReply = false;
        throw new Error("reply lost");
      }
      return response;
    },
  };
  return { state, transport };
}

describe("uuidV7", () => {
  it("makes ids the protocol accepts, ordered by time", () => {
    const random = (n: number) => new Uint8Array(n).fill(0xff);
    const a = uuidV7(random, 1_000);
    const b = uuidV7(random, 2_000);
    expect(uuidV7Schema.safeParse(a).success).toBe(true);
    expect(a < b).toBe(true);
    expect(a.startsWith("00000000-03e8-7")).toBe(true);
  });
});

describe("SyncEngine", () => {
  it("keeps writes made offline and sends them once back online", async () => {
    const server = testServer();
    const net = flaky(server.transport);
    const { engine, storage } = await device(net.transport);
    net.state.offline = true;

    const id = await engine.add("note", { text: "Groceries" });
    await engine.update("note", id, { text: "Groceries, Lidl" });
    expect(engine.rows("note")).toEqual([{ id, text: "Groceries, Lidl", pending: true }]);
    expect(storage.snapshot().outbox).toHaveLength(1);
    await expect(engine.sync()).rejects.toThrow("offline");

    net.state.offline = false;
    await engine.sync();
    expect(server.live("note")).toEqual([{ id, text: "Groceries, Lidl", etag: expect.any(String) }]);
    expect(engine.rows("note")).toEqual([{ id, text: "Groceries, Lidl", pending: false }]);
    expect(engine.pendingCount).toBe(0);
  });

  it("brings another device's changes and deletes, across several pages", async () => {
    const server = testServer(2);
    const a = await device(server.transport);
    const b = await device(server.transport);
    const ids = [await a.engine.add("note", { n: 1 }), await a.engine.add("note", { n: 2 }), await a.engine.add("note", { n: 3 })];
    await a.engine.remove("note", ids[0] ?? "");
    await a.engine.sync();

    await b.engine.sync();
    expect(b.engine.rows("note").map((r) => r.n)).toEqual([2, 3]);
    expect(b.engine.checkpoint).toBe(a.engine.checkpoint);
    expect(b.storage.snapshot().rows.note).toHaveLength(2);
  });

  it("lets this device's changed fields win a conflict and keeps the other device's other fields", async () => {
    const server = testServer();
    const { engine } = await device(server.transport);
    const id = await engine.add("note", { text: "Rent", amount: "500" });
    await engine.sync();

    server.edit("note", id, { amount: "550", text: "Rent (other phone)" });
    await engine.update("note", id, { text: "Rent, flat" });
    expect(engine.rows("note")).toEqual([{ id, text: "Rent, flat", amount: "500", pending: true }]);
    await engine.sync();

    expect(server.live("note")).toEqual([{ id, text: "Rent, flat", amount: "550", etag: expect.any(String) }]);
    expect(engine.rows("note")).toEqual([{ id, text: "Rent, flat", amount: "550", pending: false }]);
  });

  it("does not add a row twice when the server's reply to an add is lost", async () => {
    const server = testServer();
    const net = flaky(server.transport);
    const { engine } = await device(net.transport);
    const id = await engine.add("note", { text: "Coffee" });
    net.state.dropReply = true;
    await expect(engine.sync()).rejects.toThrow("reply lost");
    await engine.update("note", id, { text: "Coffee, oat milk" });

    await engine.sync();
    expect(server.live("note")).toEqual([{ id, text: "Coffee, oat milk", etag: expect.any(String) }]);
    expect(engine.pendingCount).toBe(0);
    expect(engine.rows("note")).toEqual([{ id, text: "Coffee, oat milk", pending: false }]);
  });

  it("drops an edit to a row another device deleted", async () => {
    const server = testServer();
    const { engine } = await device(server.transport);
    const id = await engine.add("note", { text: "Gym" });
    await engine.sync();
    server.remove("note", id);

    await engine.update("note", id, { text: "Gym, yearly" });
    await engine.sync();
    expect(engine.rows("note")).toEqual([]);
    expect(engine.pendingCount).toBe(0);
  });

  it("never sends a row that was added and deleted before it reached the server", async () => {
    const server = testServer();
    let pushes = 0;
    const transport: SyncTransport = { ...server.transport, push: (e, b) => (pushes++, server.transport.push(e, b)) };
    const { engine } = await device(transport);
    const id = await engine.add("note", { text: "Typo" });
    await engine.remove("note", id);
    await engine.sync();
    expect(pushes).toBe(0);
    expect(engine.rows("note")).toEqual([]);
  });

  it("queues an edit made while the row is being sent and sends it after", async () => {
    const server = testServer();
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const transport: SyncTransport = {
      ...server.transport,
      push: async (entity, batch) => {
        await gate;
        return server.transport.push(entity, batch);
      },
    };
    const { engine } = await device(transport);
    const id = await engine.add("note", { text: "Taxi" });
    const syncing = engine.sync();
    await engine.update("note", id, { text: "Taxi to airport" });
    await engine.update("note", id, { tip: "5" });
    release();
    await syncing;
    await engine.sync();

    expect(server.live("note")).toEqual([{ id, text: "Taxi to airport", tip: "5", etag: expect.any(String) }]);
    expect(engine.pendingCount).toBe(0);
  });

  it("bases an edit made while an earlier edit is being sent on that edit, so nothing conflicts", async () => {
    const server = testServer();
    const codes: string[] = [];
    let gate: Promise<void> = Promise.resolve();
    let release = () => {};
    const transport: SyncTransport = {
      ...server.transport,
      push: async (entity, batch) => {
        await gate;
        const response = await server.transport.push(entity, batch);
        codes.push(...Object.values(response.id2error).map((e) => e.code));
        return response;
      },
    };
    const { engine } = await device(transport);
    const id = await engine.add("note", { text: "Phone bill" });
    await engine.sync();

    gate = new Promise<void>((resolve) => (release = resolve));
    await engine.update("note", id, { text: "Phone bill, November" });
    const syncing = engine.sync();
    await engine.update("note", id, { amount: "19.99" });
    release();
    await syncing;

    expect(codes).toEqual([]);
    expect(server.live("note")).toEqual([{ id, text: "Phone bill, November", amount: "19.99", etag: expect.any(String) }]);
  });

  it("picks up the outbox where it left off after a restart", async () => {
    const server = testServer();
    const net = flaky(server.transport);
    const first = await device(net.transport);
    net.state.offline = true;
    const id = await first.engine.add("note", { text: "Bus pass" });
    await first.engine.update("note", id, { text: "Bus pass, monthly" });

    net.state.offline = false;
    const restarted = await device(net.transport, first.storage);
    expect(restarted.engine.rows("note")).toEqual([{ id, text: "Bus pass, monthly", pending: true }]);
    await restarted.engine.sync();
    expect(server.live("note")).toEqual([{ id, text: "Bus pass, monthly", etag: expect.any(String) }]);
  });

  it("returns the same rows array until something changes", async () => {
    const server = testServer();
    const { engine } = await device(server.transport);
    await engine.add("note", { text: "Lunch" });
    const first = engine.rows("note");
    expect(engine.rows("note")).toBe(first);
    await engine.add("note", { text: "Dinner" });
    expect(engine.rows("note")).not.toBe(first);
    expect(engine.rows("note")).toHaveLength(2);
  });

  it("tells listeners whether a change was made here or came from a sync", async () => {
    const server = testServer();
    const { engine } = await device(server.transport);
    const changes: string[] = [];
    engine.subscribe((change) => changes.push(change));
    await engine.add("note", { text: "Parking" });
    await engine.sync();
    expect(changes[0]).toBe("local");
    expect(changes.slice(1).every((c) => c === "sync")).toBe(true);
  });

  it("writes nothing to storage once closed, so a cleared store stays empty", async () => {
    const server = testServer();
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    const slow: SyncTransport = { ...server.transport, pull: async (cp) => (await gate, server.transport.pull(cp)) };
    const other = await device(server.transport);
    await other.engine.add("note", { text: "From another device" });
    await other.engine.sync();

    const { engine, storage } = await device(slow);
    const syncing = engine.sync();
    engine.close();
    await storage.clear();
    release();
    await syncing;
    await engine.add("note", { text: "After sign-out" });
    expect(storage.snapshot()).toEqual({ checkpoint: 0, rows: {}, outbox: [] });
  });

  it("runs one sync at a time and runs again if asked during one", async () => {
    const server = testServer();
    let pulls = 0;
    const transport: SyncTransport = { ...server.transport, pull: (cp) => (pulls++, server.transport.pull(cp)) };
    const { engine } = await device(transport);
    await Promise.all([engine.sync(), engine.sync(), engine.sync()]);
    expect(pulls).toBe(2);
  });
});

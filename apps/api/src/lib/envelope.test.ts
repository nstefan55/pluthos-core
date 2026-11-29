// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from "vitest";
import { DecryptionError, decryptField, encryptField, importKek } from "./envelope";

const KEK_A = btoa(String.fromCharCode(...new Uint8Array(32).fill(7)));
const KEK_B = btoa(String.fromCharCode(...new Uint8Array(32).fill(9)));
const CONTEXT = "connection.api_key:0193a1b2-0000-7000-8000-000000000001";

describe("envelope encryption", () => {
  it("round-trips a value", async () => {
    const kek = await importKek(KEK_A);
    const stored = await encryptField("kraken-key-123", kek, CONTEXT);
    expect(stored.startsWith("v1.k1.")).toBe(true);
    expect(stored).not.toContain("kraken-key-123");
    expect(await decryptField(stored, [kek], CONTEXT)).toBe("kraken-key-123");
  });

  it("uses a fresh data key and IV every time", async () => {
    const kek = await importKek(KEK_A);
    const a = await encryptField("same", kek, CONTEXT);
    const b = await encryptField("same", kek, CONTEXT);
    expect(a).not.toBe(b);
  });

  it("fails when the value is moved to another row or column", async () => {
    const kek = await importKek(KEK_A);
    const stored = await encryptField("secret", kek, CONTEXT);
    await expect(decryptField(stored, [kek], "connection.api_key:other-row")).rejects.toThrow(DecryptionError);
  });

  it("fails with the wrong key", async () => {
    const stored = await encryptField("secret", await importKek(KEK_A), CONTEXT);
    await expect(decryptField(stored, [await importKek(KEK_B)], CONTEXT)).rejects.toThrow(DecryptionError);
  });

  it("fails when the ciphertext is tampered with", async () => {
    const kek = await importKek(KEK_A);
    const parts = (await encryptField("secret", kek, CONTEXT)).split(".");
    const last = parts[4] ?? "";
    parts[4] = (last[0] === "A" ? "B" : "A") + last.slice(1);
    await expect(decryptField(parts.join("."), [kek], CONTEXT)).rejects.toThrow(DecryptionError);
  });

  it("picks the right key during rotation", async () => {
    const oldKek = await importKek(KEK_A, "k1");
    const newKek = await importKek(KEK_B, "k2");
    const stored = await encryptField("secret", oldKek, CONTEXT);
    expect(await decryptField(stored, [newKek, oldKek], CONTEXT)).toBe("secret");
  });

  it("rejects a KEK of the wrong length", async () => {
    await expect(importKek(btoa("short"))).rejects.toThrow(/32 bytes/);
  });
});

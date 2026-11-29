// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Field-level envelope encryption (decision Q4, safety rule S3).
 *
 * Each value gets its own random data key (DEK). The DEK encrypts the value with
 * AES-256-GCM; the key-encryption key (KEK) from the server's environment wraps the
 * DEK with AES-KW. Only the wrapped DEK is stored, next to the ciphertext, so a
 * database dump or backup alone can't be decrypted.
 *
 * `context` is bound as additional authenticated data: pass something like
 * "connection.api_key:<row id>" so a ciphertext copied into another row or column
 * fails to decrypt.
 *
 * Stored format: `v1.<kekId>.<wrappedDek>.<iv>.<ciphertext>` (base64url parts).
 */

const VERSION = "v1";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export interface Kek {
  /** Short id stored with each value, so keys can be rotated. */
  id: string;
  key: CryptoKey;
}

export class DecryptionError extends Error {
  constructor(reason: string) {
    super(`Could not decrypt value: ${reason}`);
    this.name = "DecryptionError";
  }
}

function toBase64Url(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  for (const b of view) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const padded = text.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(text.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Import the KEK from base64 (32 random bytes: `openssl rand -base64 32`). */
export async function importKek(base64: string, id = "k1"): Promise<Kek> {
  if (!/^[a-z0-9]+$/i.test(id)) throw new Error("KEK id must be alphanumeric");
  const raw = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  if (raw.length !== 32) throw new Error(`ENCRYPTION_KEK must be 32 bytes, got ${raw.length}`);
  const key = await crypto.subtle.importKey("raw", raw, "AES-KW", false, ["wrapKey", "unwrapKey"]);
  return { id, key };
}

export async function encryptField(plaintext: string, kek: Kek, context: string): Promise<string> {
  const dek = (await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
  ])) as CryptoKey;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(context) },
    dek,
    encoder.encode(plaintext),
  );
  const wrapped = await crypto.subtle.wrapKey("raw", dek, kek.key, "AES-KW");
  return [VERSION, kek.id, toBase64Url(wrapped), toBase64Url(iv), toBase64Url(ciphertext)].join(".");
}

export async function decryptField(stored: string, keks: readonly Kek[], context: string): Promise<string> {
  const parts = stored.split(".");
  if (parts.length !== 5 || parts[0] !== VERSION) throw new DecryptionError("unknown format");
  const [, kekId, wrapped, iv, ciphertext] = parts as [string, string, string, string, string];
  const kek = keks.find((k) => k.id === kekId);
  if (!kek) throw new DecryptionError(`no key "${kekId}"`);
  try {
    const dek = await crypto.subtle.unwrapKey(
      "raw",
      fromBase64Url(wrapped),
      kek.key,
      "AES-KW",
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64Url(iv), additionalData: encoder.encode(context) },
      dek,
      fromBase64Url(ciphertext),
    );
    return decoder.decode(plaintext);
  } catch {
    // Wrong key, wrong context or tampered data: never say which.
    throw new DecryptionError("authentication failed");
  }
}

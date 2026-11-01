import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const VERSION = 1;

function keyFromSecret(secret: string): Buffer {
  if (secret.length < 32) {
    throw new Error("TOKEN_ENCRYPTION_KEY must be at least 32 characters.");
  }
  return createHash("sha256").update(secret, "utf8").digest();
}

export function encryptToken(plain: string, secret: string): Uint8Array {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", keyFromSecret(secret), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return new Uint8Array(Buffer.concat([Buffer.from([VERSION]), iv, tag, encrypted]));
}

export function decryptToken(payload: Uint8Array, secret: string): string {
  if (payload[0] !== VERSION) {
    throw new Error("Unknown token version.");
  }
  if (payload.byteLength < 1 + 12 + 16) {
    throw new Error("Token payload is too short.");
  }
  const iv = Buffer.from(payload.subarray(1, 13));
  const tag = Buffer.from(payload.subarray(13, 29));
  const encrypted = Buffer.from(payload.subarray(29));
  const decipher = createDecipheriv("aes-256-gcm", keyFromSecret(secret), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

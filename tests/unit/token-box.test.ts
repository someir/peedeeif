import { decryptToken, encryptToken } from "@/lib/crypto/token-box";

const SECRET = "test-only-key-that-is-at-least-32-chars";

describe("token box", () => {
  it("round-trips a token", () => {
    const payload = encryptToken("gho_example", SECRET);
    expect(payload[0]).toBe(1);
    expect(decryptToken(payload, SECRET)).toBe("gho_example");
  });

  it("uses a fresh IV each time", () => {
    const first = encryptToken("same", SECRET);
    const second = encryptToken("same", SECRET);
    expect(Buffer.from(first).equals(Buffer.from(second))).toBe(false);
  });

  it("rejects a short key", () => {
    expect(() => encryptToken("x", "too-short")).toThrow(/32/);
  });

  it("rejects a payload that was changed", () => {
    const payload = encryptToken("gho_example", SECRET);
    const tampered = new Uint8Array(payload);
    const last = tampered.length - 1;
    const current = tampered[last] ?? 0;
    tampered[last] = current ^ 1;
    expect(() => decryptToken(tampered, SECRET)).toThrow();
  });

  it("rejects the wrong key", () => {
    const payload = encryptToken("gho_example", SECRET);
    expect(() => decryptToken(payload, `${SECRET}-other-value-ok`)).toThrow();
  });
});

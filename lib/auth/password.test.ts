import { describe, expect, it } from "vitest";
import { generateTemporaryPassword, hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("produces the scrypt$N$r$p$salt$hash format", async () => {
    const hash = await hashPassword("Correct-Horse-9");
    const parts = hash.split("$");
    expect(parts).toHaveLength(6);
    expect(parts.slice(0, 4)).toEqual(["scrypt", "32768", "8", "3"]);
  }, 20000);

  it("verifies the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("Correct-Horse-9");
    expect(await verifyPassword("Correct-Horse-9", hash)).toBe(true);
    expect(await verifyPassword("correct-horse-9", hash)).toBe(false);
  }, 20000);

  it("uses a fresh salt every time", async () => {
    const a = await hashPassword("same-password-1");
    const b = await hashPassword("same-password-1");
    expect(a).not.toBe(b);
  }, 20000);

  it("returns false for malformed stored hashes", async () => {
    expect(await verifyPassword("x", "")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$a$b$c$d$e")).toBe(false);
    expect(await verifyPassword("x", "scrypt$abc$8$3$AAAA$AAAA")).toBe(false);
  });
});

describe("generateTemporaryPassword", () => {
  it("is 12 characters with letters and digits", () => {
    for (let i = 0; i < 50; i++) {
      const pw = generateTemporaryPassword();
      expect(pw).toHaveLength(12);
      expect(pw).toMatch(/[A-Za-z]/);
      expect(pw).toMatch(/\d/);
    }
  });
});

import crypto from "crypto";

const KEY_LEN = 64;

/**
 * Şifreyi rastgele tuz (salt) ve Node.js scrypt ile güvenli biçimde özetler.
 * Düz metin şifre hiçbir zaman diske yazılmaz.
 */
export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto
    .scryptSync(plainPassword, salt, KEY_LEN)
    .toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Kullanıcı şifresini kayıtlı scrypt özetiyle zamanlama saldırısına dayanıklı
 * (`timingSafeEqual`) biçimde doğrular.
 */
export function verifyPassword(
  plainPassword: string,
  storedHash: string
): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(plainPassword, salt, KEY_LEN);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (derived.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expectedBuf);
}

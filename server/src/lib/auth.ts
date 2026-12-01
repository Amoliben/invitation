import crypto from "node:crypto";
import { config } from "../config.ts";

// ---- Passwords (scrypt) ----
export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string) {
  const [, saltHex, hashHex] = stored.split("$");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

/** Hash of a random password, checked against when the email is unknown (equalises login timing). */
export const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString("hex"));

// ---- Tokens (HMAC-signed, JWT-like) ----
export interface TokenPayload {
  sub: number;
  v: number; // token_version — bumping it logs out every session
  exp: number;
}

const sign = (data: string) => crypto.createHmac("sha256", config.jwtSecret).update(data).digest("base64url");

export function createToken(userId: number, tokenVersion: number) {
  const payload: TokenPayload = { sub: userId, v: tokenVersion, exp: Date.now() + config.tokenTtlHours * 36e5 };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token: string): TokenPayload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as TokenPayload;
    return payload.exp > Date.now() ? payload : null;
  } catch {
    return null;
  }
}

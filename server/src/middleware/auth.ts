import { one } from "../db/index.ts";
import { readToken } from "../lib/auth.ts";
import { handle } from "../lib/http.ts";

export interface AdminUser {
  id: number;
  email: string;
  tokenVersion: number;
}

/** Requires a valid admin Bearer token. Sets res.locals.user. */
export const requireAdmin = handle(async (req, res, next) => {
  const header = req.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = token ? readToken(token) : null;
  const user = payload
    ? await one<AdminUser>(`SELECT id, email, token_version AS "tokenVersion" FROM users WHERE id = $1`, [payload.sub])
    : undefined;

  if (!payload || !user || user.tokenVersion !== payload.v) {
    res.status(401).json({ error: "Please sign in." });
    return;
  }
  res.locals.user = user;
  next();
});

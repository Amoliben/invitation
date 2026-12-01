/**
 *   POST /api/admin/auth/login     { email, password } → { token, user }
 *   GET  /api/admin/auth/me        current admin
 *   PUT  /api/admin/auth/password  { current, next } — also signs out other sessions
 */
import { Router } from "express";
import { one } from "../../db/index.ts";
import { createToken, DUMMY_HASH, hashPassword, verifyPassword } from "../../lib/auth.ts";
import { handle, HttpError, str } from "../../lib/http.ts";
import { requireAdmin, type AdminUser } from "../../middleware/auth.ts";
import { rateLimit } from "../../middleware/rateLimit.ts";

export const authRouter = Router();

const loginLimit = rateLimit({ windowMs: 15 * 60e3, max: 10, message: "Too many sign-in attempts. Try again in 15 minutes." });

authRouter.post(
  "/login",
  loginLimit,
  handle(async (req, res) => {
    const email = str(req.body?.email, 200, "Email").toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const user = await one<{ id: number; email: string; password_hash: string; token_version: number }>(
      "SELECT id, email, password_hash, token_version FROM users WHERE email = $1",
      [email],
    );

    // Always run the (slow) password check so response time does not reveal whether the email exists.
    const ok = verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) throw new HttpError(401, "Wrong email or password.");
    res.json({ token: createToken(user.id, user.token_version), user: { id: user.id, email: user.email } });
  }),
);

authRouter.get("/me", requireAdmin, (_req, res) => {
  const { id, email } = res.locals.user as AdminUser;
  res.json({ id, email });
});

authRouter.put(
  "/password",
  requireAdmin,
  handle(async (req, res) => {
    const me = res.locals.user as AdminUser;
    const current = typeof req.body?.current === "string" ? req.body.current : "";
    const next = typeof req.body?.next === "string" ? req.body.next : "";
    if (next.length < 8) throw new HttpError(400, "New password must be at least 8 characters.");

    const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [me.id]);
    if (!row || !verifyPassword(current, row.password_hash)) throw new HttpError(400, "Current password is wrong.");

    const updated = await one<{ token_version: number }>(
      "UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2 RETURNING token_version",
      [hashPassword(next), me.id],
    );
    res.json({ token: createToken(me.id, updated!.token_version) });
  }),
);


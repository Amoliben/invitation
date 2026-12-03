/**
 *   GET /api/:slug/admin/content   full editable site content
 *   PUT /api/:slug/admin/content   replace site content (validated against the default shape)
 */
import { Router } from "express";
import { handle } from "../../lib/http.ts";
import { getContent, saveContent } from "../../lib/repo.ts";
import type { AdminUser } from "../../middleware/auth.ts";

export const contentRouter = Router({ mergeParams: true });

contentRouter.get(
  "/",
  handle(async (req, res) => {
    const user = res.locals.user as AdminUser & { weddingSlug: string };
    res.json(await getContent(user.weddingSlug));
  }),
);

contentRouter.put(
  "/",
  handle(async (req, res) => {
    const user = res.locals.user as AdminUser & { weddingSlug: string };
    res.json(await saveContent(user.weddingSlug, req.body));
  }),
);

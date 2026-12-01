/**
 *   GET /api/admin/content   full editable site content
 *   PUT /api/admin/content   replace site content (validated against the default shape)
 */
import { Router } from "express";
import { handle } from "../../lib/http.ts";
import { getContent, saveContent } from "../../lib/repo.ts";

export const contentRouter = Router();

contentRouter.get(
  "/",
  handle(async (_req, res) => {
    res.json(await getContent());
  }),
);

contentRouter.put(
  "/",
  handle(async (req, res) => {
    res.json(await saveContent(req.body));
  }),
);

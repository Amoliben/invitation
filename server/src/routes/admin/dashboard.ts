/**  GET /api/admin/dashboard — numbers for the admin home page. */
import { Router } from "express";
import type { DashboardStats } from "../../../../shared/content.ts";
import { many, one } from "../../db/index.ts";
import { handle } from "../../lib/http.ts";
import { toRsvp } from "../../lib/repo.ts";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/",
  handle(async (_req, res) => {
    const s = await one<Record<string, number>>(`
      SELECT
        (SELECT COUNT(*) FROM rsvps)::int                                                    AS rsvp_total,
        (SELECT COUNT(*) FROM rsvps WHERE attending = 'yes')::int                            AS rsvp_yes,
        (SELECT COUNT(*) FROM rsvps WHERE attending = 'no')::int                             AS rsvp_no,
        (SELECT COALESCE(SUM(guests), 0) FROM rsvps WHERE attending = 'yes')::int            AS guests,
        (SELECT COUNT(*) FROM rsvps WHERE wish <> '' AND wish_status = 'pending')::int       AS wishes_pending,
        (SELECT COUNT(*) FROM guest_uploads)::int                                            AS uploads_total,
        (SELECT COUNT(*) FROM guest_uploads WHERE status = 'pending')::int                   AS uploads_pending,
        (SELECT COUNT(*) FROM media)::int                                                    AS media_count,
        ((SELECT COALESCE(SUM(size), 0) FROM media)
          + (SELECT COALESCE(SUM(size), 0) FROM guest_uploads))::bigint                      AS bytes
    `);
    const latest = await many("SELECT * FROM rsvps ORDER BY created_at DESC, id DESC LIMIT 5");

    const stats: DashboardStats = {
      rsvps: { total: s!.rsvp_total, attending: s!.rsvp_yes, declined: s!.rsvp_no, guests: s!.guests },
      wishesPending: s!.wishes_pending,
      guestUploads: { total: s!.uploads_total, pending: s!.uploads_pending },
      media: { count: s!.media_count, bytes: s!.bytes },
      latestRsvps: latest.map(toRsvp),
    };
    res.json(stats);
  }),
);

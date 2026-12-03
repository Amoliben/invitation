/**  GET /api/:slug/admin/dashboard — numbers for the admin home page. */
import { Router } from "express";
import type { DashboardStats } from "../../../../shared/content.ts";
import { many, one } from "../../db/index.ts";
import { handle } from "../../lib/http.ts";
import { toRsvp, getWeddingId } from "../../lib/repo.ts";
import type { AdminUser } from "../../middleware/auth.ts";

export const dashboardRouter = Router({ mergeParams: true });

dashboardRouter.get(
  "/",
  handle(async (req, res) => {
    const user = res.locals.user as AdminUser;
    const wid = user.weddingId ?? await getWeddingId(user.weddingSlug);

    const s = await one<Record<string, number>>(`
      SELECT
        (SELECT COUNT(*) FROM rsvps WHERE wedding_id = $1)::int                                                    AS rsvp_total,
        (SELECT COUNT(*) FROM rsvps WHERE wedding_id = $1 AND attending = 'yes')::int                            AS rsvp_yes,
        (SELECT COUNT(*) FROM rsvps WHERE wedding_id = $1 AND attending = 'no')::int                             AS rsvp_no,
        (SELECT COALESCE(SUM(guests), 0) FROM rsvps WHERE wedding_id = $1 AND attending = 'yes')::int            AS guests,
        (SELECT COUNT(*) FROM rsvps WHERE wedding_id = $1 AND wish <> '' AND wish_status = 'pending')::int       AS wishes_pending,
        (SELECT COUNT(*) FROM guest_uploads WHERE wedding_id = $1)::int                                          AS uploads_total,
        (SELECT COUNT(*) FROM guest_uploads WHERE wedding_id = $1 AND status = 'pending')::int                   AS uploads_pending,
        (SELECT COUNT(*) FROM media WHERE wedding_id = $1)::int                                                  AS media_count,
        ((SELECT COALESCE(SUM(size), 0) FROM media WHERE wedding_id = $1)
          + (SELECT COALESCE(SUM(size), 0) FROM guest_uploads WHERE wedding_id = $1))::bigint                    AS bytes
    `, [wid]);

    const latest = await many("SELECT * FROM rsvps WHERE wedding_id = $1 ORDER BY created_at DESC, id DESC LIMIT 5", [wid]);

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

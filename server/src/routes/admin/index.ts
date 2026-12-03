import { Router } from "express";
import { requireAdmin } from "../../middleware/auth.ts";
import { authRouter } from "./auth.ts";
import { contentRouter } from "./content.ts";
import { dashboardRouter } from "./dashboard.ts";
import { guestUploadsRouter } from "./guestUploads.ts";
import { mediaRouter } from "./media.ts";
import { rsvpsRouter } from "./rsvps.ts";

/** Everything under /api/:slug/admin. Only /auth/login is reachable without a token. */
export const adminRouter = Router({ mergeParams: true });

adminRouter.use("/auth", authRouter);
adminRouter.use(requireAdmin);
adminRouter.use("/dashboard", dashboardRouter);
adminRouter.use("/content", contentRouter);
adminRouter.use("/media", mediaRouter);
adminRouter.use("/rsvps", rsvpsRouter);
adminRouter.use("/guest-uploads", guestUploadsRouter);

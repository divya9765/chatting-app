import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { listSnaps, uploadSnap, viewSnap } from "../controllers/snap.controller.js";

const router = express.Router();

router.get("/", protectRoute, listSnaps);
router.post("/", protectRoute, uploadSnap);
router.post("/:id/view", protectRoute, viewSnap);

export default router;

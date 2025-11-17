import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getOrCreateChat, listMyChats } from "../controllers/chat.controller.js";

const router = express.Router();

router.get("/", protectRoute, listMyChats);
router.post("/:userId", protectRoute, getOrCreateChat);

export default router;

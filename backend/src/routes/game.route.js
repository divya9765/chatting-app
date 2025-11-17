import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { joinGameRoom, listGames } from "../controllers/game.controller.js";

const router = express.Router();

router.get("/", protectRoute, listGames);
router.post("/rooms/:roomId/join", protectRoute, joinGameRoom);

export default router;

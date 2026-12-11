import express from "express";
import {
  getChallenges,
  joinChallenge,
  leaveChallenge,
  completeChallenge,
  getLeaderboard,
} from "../controllers/challengeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getChallenges);
router.get("/leaderboard", getLeaderboard);
router.post("/:id/join", joinChallenge);
router.delete("/:id/leave", leaveChallenge);
router.patch("/:id/complete", completeChallenge);

export default router;

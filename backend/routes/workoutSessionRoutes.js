import express from "express";
import { body } from "express-validator";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../utils/validateRequest.js";
import {
  addWorkoutSet,
  finishWorkoutSession,
  getActiveWorkoutSession,
  getWorkoutSessionHistory,
  pauseWorkoutSession,
  resumeWorkoutSession,
  startWorkoutSession,
  updateWorkoutSet,
} from "../controllers/workoutSessionController.js";

const router = express.Router();

router.use(protect);

router.get("/active", getActiveWorkoutSession);
router.get("/", getWorkoutSessionHistory);
router.post(
  "/",
  [body("workoutId").isMongoId().withMessage("A valid workout plan is required.")],
  validateRequest,
  startWorkoutSession
);
router.post(
  "/:id/exercises/:exerciseId/sets",
  [body("targetReps").optional().isString().isLength({ max: 30 })],
  validateRequest,
  addWorkoutSet
);
router.patch(
  "/:id/sets/:exerciseId/:setId",
  [
    body("reps").optional({ nullable: true }).isInt({ min: 0, max: 1000 }),
    body("weight").optional({ nullable: true }).isFloat({ min: 0, max: 2000 }),
    body("completed").optional().isBoolean(),
  ],
  validateRequest,
  updateWorkoutSet
);
router.patch("/:id/pause", pauseWorkoutSession);
router.patch("/:id/resume", resumeWorkoutSession);
router.patch("/:id/finish", finishWorkoutSession);

export default router;

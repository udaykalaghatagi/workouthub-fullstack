import express from "express";
import { body } from "express-validator";
import {
  createWorkout,
  getWorkouts,
  getWorkoutById,
  updateWorkout,
  deleteWorkout,
} from "../controllers/workoutController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../utils/validateRequest.js";

const router = express.Router();

router.use(protect);

const workoutValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Workout title is required")
    .isLength({ max: 100 })
    .withMessage("Workout title cannot exceed 100 characters"),
  body("days")
    .isArray({ min: 1 })
    .withMessage("Select at least one workout day"),
  body("duration")
    .isInt({ min: 5, max: 300 })
    .withMessage("Duration must be between 5 and 300 minutes"),
  body("exercises")
    .isArray({ min: 1 })
    .withMessage("Add at least one exercise to the workout plan"),
  body("exercises.*.name")
    .trim()
    .notEmpty()
    .withMessage("Each exercise must have a name"),
  body("exercises.*.sets")
    .isInt({ min: 1, max: 50 })
    .withMessage("Sets must be between 1 and 50"),
  body("exercises.*.targetWeight")
    .optional({ values: "falsy" })
    .isFloat({ min: 0, max: 2000 })
    .withMessage("Target weight must be between 0 and 2000 kg"),
  body("exercises.*.reps")
    .notEmpty()
    .withMessage("Repetitions are required for each exercise"),
];

router.route("/").post(workoutValidation, validateRequest, createWorkout).get(getWorkouts);

router
  .route("/:id")
  .get(getWorkoutById)
  .put(workoutValidation, validateRequest, updateWorkout)
  .delete(deleteWorkout);

export default router;

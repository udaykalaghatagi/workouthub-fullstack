import express from "express";
import { body } from "express-validator";
import {
  addProgress,
  getProgress,
  deleteProgress,
} from "../controllers/progressController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../utils/validateRequest.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .post(
    [
      body("weight")
        .optional({ values: "falsy" })
        .isFloat({ min: 20, max: 500 })
        .withMessage("Weight must be between 20 and 500 kg"),
      body("durationMinutes")
        .optional({ values: "falsy" })
        .isInt({ min: 0, max: 600 })
        .withMessage("Duration must be between 0 and 600 minutes"),
    ],
    validateRequest,
    addProgress
  )
  .get(getProgress);

router.delete("/:id", deleteProgress);

export default router;

import express from "express";
import { body } from "express-validator";
import { getUserProfile, updateUserProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../utils/validateRequest.js";

const router = express.Router();

router.use(protect);

router.get("/profile", getUserProfile);

router.put(
  "/profile",
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage("Name must be between 2 and 80 characters"),
    body("fitnessGoal")
      .optional()
      .isIn(["Weight Loss", "Muscle Gain", "Strength", "Endurance", "General Fitness"])
      .withMessage("Invalid fitness goal"),
    body("experienceLevel")
      .optional()
      .isIn(["Beginner", "Intermediate", "Advanced"])
      .withMessage("Invalid experience level"),
    body("height")
      .optional({ values: "falsy" })
      .isFloat({ min: 50, max: 300 })
      .withMessage("Height must be between 50 and 300 cm"),
    body("weight")
      .optional({ values: "falsy" })
      .isFloat({ min: 20, max: 500 })
      .withMessage("Weight must be between 20 and 500 kg"),
  ],
  validateRequest,
  updateUserProfile
);

export default router;

import express from "express";
import { body } from "express-validator";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../utils/validateRequest.js";
import {
  addPersonalRecord,
  deletePersonalRecord,
  getPersonalRecords,
} from "../controllers/personalRecordController.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(getPersonalRecords)
  .post(
    [
      body("exercise")
        .isIn(["Bench Press", "Squat", "Deadlift", "Shoulder Press", "Bicep Curl"])
        .withMessage("Select a supported lift."),
      body("weight")
        .isFloat({ min: 0.1, max: 2000 })
        .withMessage("Weight must be greater than 0 and no more than 2000 kg."),
      body("date").optional().isISO8601().withMessage("Enter a valid record date."),
      body("notes").optional().isString().isLength({ max: 300 }),
    ],
    validateRequest,
    addPersonalRecord
  );

router.delete("/:id", deletePersonalRecord);

export default router;

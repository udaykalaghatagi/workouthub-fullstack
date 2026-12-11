import mongoose from "mongoose";

const LIFTS = [
  "Bench Press",
  "Squat",
  "Deadlift",
  "Shoulder Press",
  "Bicep Curl",
];

const personalRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    exercise: {
      type: String,
      required: true,
      enum: LIFTS,
    },
    weight: {
      type: Number,
      required: true,
      min: 0.1,
      max: 2000,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
  },
  { timestamps: true }
);

personalRecordSchema.index({ user: 1, exercise: 1, date: -1 });

const PersonalRecord = mongoose.model("PersonalRecord", personalRecordSchema);

export default PersonalRecord;

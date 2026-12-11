import mongoose from "mongoose";

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Challenge title is required"],
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, "Challenge description is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Daily", "Weekly"],
      required: true,
      index: true,
    },
    points: {
      type: Number,
      required: true,
      min: 10,
      default: 50,
    },
    badgeName: {
      type: String,
      required: true,
      trim: true,
    },
    targetSummary: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Challenge = mongoose.model("Challenge", challengeSchema);

export default Challenge;

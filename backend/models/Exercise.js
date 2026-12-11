import mongoose from "mongoose";

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Exercise name is required"],
      trim: true,
      unique: true,
    },
    muscleGroup: {
      type: String,
      required: [true, "Muscle group is required"],
      enum: ["Chest", "Back", "Legs", "Arms", "Biceps", "Triceps", "Shoulders", "Abs"],
      index: true,
    },
    description: {
      type: String,
      required: [true, "Exercise description is required"],
      trim: true,
    },
    instructions: {
      type: [String],
      required: [true, "Exercise instructions are required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one instruction step is required",
      },
    },
    defaultSets: {
      type: Number,
      default: 3,
      min: 1,
      max: 20,
    },
    defaultReps: {
      type: String,
      default: "10-12",
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Intermediate",
    },
    equipment: {
      type: String,
      default: "Bodyweight",
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, "Exercise image URL is required"],
      trim: true,
    },
    demoUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Index for text and category searches
exerciseSchema.index({ name: "text", description: "text", muscleGroup: 1 });

const Exercise = mongoose.model("Exercise", exerciseSchema);

export default Exercise;

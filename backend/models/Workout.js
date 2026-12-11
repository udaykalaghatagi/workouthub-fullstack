import mongoose from "mongoose";

const workoutExerciseSchema = new mongoose.Schema(
  {
    exercise: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exercise",
      default: null,
    },
    name: {
      type: String,
      required: [true, "Exercise name is required"],
      trim: true,
    },
    muscleGroup: {
      type: String,
      trim: true,
      default: "General",
    },
    sets: {
      type: Number,
      required: [true, "Number of sets is required"],
      min: [1, "Sets must be at least 1"],
      max: [50, "Sets cannot exceed 50"],
    },
    targetWeight: {
      type: Number,
      min: [0, "Target weight cannot be negative"],
      max: [2000, "Target weight cannot exceed 2000 kg"],
      default: null,
    },
    reps: {
      type: String,
      required: [true, "Repetitions are required"],
      trim: true,
    },
  },
  { _id: true }
);

const workoutSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Workout title is required"],
      trim: true,
      maxlength: [100, "Workout title cannot exceed 100 characters"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
      default: "",
    },
    days: {
      type: [String],
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Please select at least one workout day",
      },
    },
    duration: {
      type: Number,
      required: [true, "Workout duration (minutes) is required"],
      min: [5, "Duration must be at least 5 minutes"],
      max: [300, "Duration cannot exceed 300 minutes"],
    },
    exercises: {
      type: [workoutExerciseSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Please add at least one exercise to the workout plan",
      },
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastCompletedAt: {
      type: Date,
      default: null,
    },
    completedHistory: {
      type: [Date],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

workoutSchema.index({ user: 1, createdAt: -1 });

const Workout = mongoose.model("Workout", workoutSchema);

export default Workout;

import mongoose from "mongoose";

const setSchema = new mongoose.Schema(
  {
    setNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    targetReps: {
      type: String,
      trim: true,
      default: "",
    },
    reps: {
      type: Number,
      min: 0,
      max: 1000,
      default: null,
    },
    weight: {
      type: Number,
      min: 0,
      max: 2000,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { _id: true }
);

const sessionExerciseSchema = new mongoose.Schema(
  {
    planExerciseId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    muscleGroup: {
      type: String,
      trim: true,
      default: "General",
    },
    targetWeight: {
      type: Number,
      min: 0,
      max: 2000,
      default: null,
    },
    sets: {
      type: [setSchema],
      default: [],
    },
  },
  { _id: true }
);

const workoutSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    workout: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    status: {
      type: String,
      enum: ["active", "paused", "completed"],
      default: "active",
      index: true,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    exercises: {
      type: [sessionExerciseSchema],
      validate: {
        validator: (items) => Array.isArray(items) && items.length > 0,
        message: "A workout session must contain at least one exercise",
      },
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    pausedAt: {
      type: Date,
      default: null,
    },
    pausedDurationMs: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

workoutSessionSchema.index({ user: 1, startedAt: -1 });
workoutSessionSchema.index(
  { user: 1, isOpen: 1 },
  { unique: true, partialFilterExpression: { isOpen: true } }
);

const WorkoutSession = mongoose.model("WorkoutSession", workoutSessionSchema);

export default WorkoutSession;

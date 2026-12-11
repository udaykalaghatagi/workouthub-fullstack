import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    weight: {
      type: Number,
      min: [20, "Weight must be at least 20 kg"],
      max: [500, "Weight cannot exceed 500 kg"],
      default: null,
    },
    measurements: {
      chest: { type: Number, min: 0, max: 300, default: null },
      waist: { type: Number, min: 0, max: 300, default: null },
      hips: { type: Number, min: 0, max: 300, default: null },
      arms: { type: Number, min: 0, max: 150, default: null },
      thighs: { type: Number, min: 0, max: 200, default: null },
    },
    workoutTitle: {
      type: String,
      trim: true,
      maxlength: [120, "Workout title cannot exceed 120 characters"],
      default: "",
    },
    workoutNote: {
      type: String,
      trim: true,
      maxlength: [500, "Workout note cannot exceed 500 characters"],
      default: "",
    },
    durationMinutes: {
      type: Number,
      min: 0,
      max: 600,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

progressSchema.index({ user: 1, date: -1 });

const Progress = mongoose.model("Progress", progressSchema);

export default Progress;

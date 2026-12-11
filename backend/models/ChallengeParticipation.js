import mongoose from "mongoose";

const challengeParticipationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    challenge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Challenge",
      required: true,
      index: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent the same user from joining the same challenge twice
challengeParticipationSchema.index({ user: 1, challenge: 1 }, { unique: true });

const ChallengeParticipation = mongoose.model(
  "ChallengeParticipation",
  challengeParticipationSchema
);

export default ChallengeParticipation;

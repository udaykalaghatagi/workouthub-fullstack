import Challenge from "../models/Challenge.js";
import ChallengeParticipation from "../models/ChallengeParticipation.js";
import User from "../models/User.js";

const getChallengePeriodStart = (type, date = new Date()) => {
  const start = new Date(date);
  start.setUTCHours(0, 0, 0, 0);
  if (type === "Weekly") {
    const daysSinceMonday = (start.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - daysSinceMonday);
  }
  return start;
};

/**
 * @desc    Get all active challenges with the logged-in user's participation status
 * @route   GET /api/challenges
 * @access  Private
 */
export const getChallenges = async (req, res, next) => {
  try {
    const [challenges, participations] = await Promise.all([
      Challenge.find({ isActive: true }).sort({ type: 1, points: 1 }),
      ChallengeParticipation.find({ user: req.user._id }),
    ]);

    const participationMap = new Map();
    participations.forEach((p) => {
      participationMap.set(p.challenge.toString(), p);
    });

    const formatted = challenges.map((challenge) => {
      const participation = participationMap.get(challenge._id.toString());
      const periodStart = getChallengePeriodStart(challenge.type);
      const completedThisPeriod =
        participation?.completedAt &&
        new Date(participation.completedAt).getTime() >= periodStart.getTime();
      return {
        ...challenge.toObject(),
        joined: Boolean(participation),
        completed: Boolean(completedThisPeriod),
        completedAt: completedThisPeriod ? participation.completedAt : null,
        periodStart,
        joinedAt: participation ? participation.joinedAt : null,
      };
    });

    return res.status(200).json({
      success: true,
      challenges: formatted,
      userStats: {
        points: req.user.points || 0,
        badges: req.user.badges || [],
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Join a fitness challenge
 * @route   POST /api/challenges/:id/join
 * @access  Private
 */
export const joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    const existing = await ChallengeParticipation.findOne({
      user: req.user._id,
      challenge: challenge._id,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already joined this challenge",
      });
    }

    const participation = await ChallengeParticipation.create({
      user: req.user._id,
      challenge: challenge._id,
    });

    return res.status(201).json({
      success: true,
      message: `Joined "${challenge.title}"`,
      participation,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Leave an uncompleted fitness challenge
 * @route   DELETE /api/challenges/:id/leave
 * @access  Private
 */
export const leaveChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    const participation = await ChallengeParticipation.findOne({
      user: req.user._id,
      challenge: req.params.id,
    });

    if (!participation) {
      return res.status(404).json({
        success: false,
        message: "You are not participating in this challenge",
      });
    }

    const periodStart = getChallengePeriodStart(challenge.type);
    if (
      participation.completed &&
      participation.completedAt &&
      participation.completedAt.getTime() >= periodStart.getTime()
    ) {
      return res.status(400).json({
        success: false,
        message: "Completed challenges cannot be left during the current period.",
      });
    }

    await participation.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Left challenge successfully",
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Mark a joined challenge as completed and award points & badge
 * @route   PATCH /api/challenges/:id/complete
 * @access  Private
 */
export const completeChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    const participation = await ChallengeParticipation.findOne({
      user: req.user._id,
      challenge: challenge._id,
    });

    if (!participation) {
      return res.status(400).json({
        success: false,
        message: "Join the challenge before marking it completed",
      });
    }

    const periodStart = getChallengePeriodStart(challenge.type);
    if (
      participation.completed &&
      participation.completedAt &&
      participation.completedAt.getTime() >= periodStart.getTime()
    ) {
      return res.status(400).json({
        success: false,
        message: "You have already completed this challenge for the current period.",
      });
    }

    participation.completed = true;
    participation.completedAt = new Date();
    await participation.save();

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        $inc: { points: challenge.points },
        $addToSet: { badges: challenge.badgeName },
      },
      { new: true }
    ).select("points badges");

    return res.status(200).json({
      success: true,
      message: `Challenge completed! Earned +${challenge.points} pts & "${challenge.badgeName}" badge`,
      participation,
      userStats: {
        points: updatedUser.points,
        badges: updatedUser.badges,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get top users leaderboard by challenge points
 * @route   GET /api/challenges/leaderboard
 * @access  Private
 */
export const getLeaderboard = async (req, res, next) => {
  try {
    const topUsers = await User.find({})
      .sort({ points: -1, createdAt: 1 })
      .limit(10)
      .select("name profilePicture points badges experienceLevel fitnessGoal");

    const leaderboard = topUsers.map((user, index) => ({
      rank: index + 1,
      _id: user._id,
      name: user.name,
      profilePicture: user.profilePicture,
      points: user.points || 0,
      badgesCount: (user.badges || []).length,
      badges: user.badges || [],
      experienceLevel: user.experienceLevel,
      isCurrentUser: user._id.toString() === req.user._id.toString(),
    }));

    return res.status(200).json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    return next(error);
  }
};

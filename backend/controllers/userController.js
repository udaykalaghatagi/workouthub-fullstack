import User from "../models/User.js";
import Workout from "../models/Workout.js";
import Progress from "../models/Progress.js";

/**
 * @desc    Get logged-in user's profile and summary stats
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const [workouts, latestWeightEntry] = await Promise.all([
      Workout.find({ user: req.user._id }).select("completedCount"),
      Progress.findOne({ user: req.user._id, weight: { $ne: null } })
        .sort({ date: -1 })
        .select("weight date"),
    ]);

    const totalCompletedWorkouts = workouts.reduce(
      (sum, item) => sum + (item.completedCount || 0),
      0
    );

    return res.status(200).json({
      success: true,
      user,
      summary: {
        totalWorkoutPlans: workouts.length,
        totalCompletedWorkouts,
        latestRecordedWeight: latestWeightEntry ? latestWeightEntry.weight : user.weight,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update logged-in user's profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const { name, fitnessGoal, height, weight, experienceLevel, profilePicture } = req.body;

    if (name !== undefined) user.name = name.trim();
    if (fitnessGoal !== undefined) user.fitnessGoal = fitnessGoal;
    if (height !== undefined) user.height = height === "" || height === null ? null : Number(height);
    if (weight !== undefined) user.weight = weight === "" || weight === null ? null : Number(weight);
    if (experienceLevel !== undefined) user.experienceLevel = experienceLevel;
    if (profilePicture !== undefined) user.profilePicture = profilePicture.trim();

    const updatedUser = await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    return next(error);
  }
};

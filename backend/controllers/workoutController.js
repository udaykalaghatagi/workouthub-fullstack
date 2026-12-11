import Workout from "../models/Workout.js";

/**
 * Helper to verify that a workout belongs to the authenticated user.
 */
const verifyOwnership = (workout, userId) => {
  return workout.user.toString() === userId.toString();
};

/**
 * @desc    Create a new workout plan for the logged-in user
 * @route   POST /api/workouts
 * @access  Private
 */
export const createWorkout = async (req, res, next) => {
  try {
    const { title, notes, days, duration, exercises } = req.body;

    const workout = await Workout.create({
      user: req.user._id,
      title: title.trim(),
      notes: notes ? notes.trim() : "",
      days,
      duration: Number(duration),
      exercises: exercises.map((ex) => ({
        exercise: ex.exercise || null,
        name: ex.name.trim(),
        muscleGroup: ex.muscleGroup || "General",
        sets: Number(ex.sets),
        targetWeight:
          ex.targetWeight !== undefined && ex.targetWeight !== "" && ex.targetWeight !== null
            ? Number(ex.targetWeight)
            : null,
        reps: String(ex.reps).trim(),
      })),
    });

    return res.status(201).json({
      success: true,
      message: "Workout plan created successfully",
      workout,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all workout plans & dashboard statistics for logged-in user
 * @route   GET /api/workouts
 * @access  Private
 */
export const getWorkouts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [workouts, total, allUserWorkouts] = await Promise.all([
      Workout.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Workout.countDocuments({ user: req.user._id }),
      Workout.find({ user: req.user._id }).select(
        "title completed completedCount lastCompletedAt completedHistory duration"
      ),
    ]);

    // Build 7-day rolling statistics from completedHistory timestamps
    const now = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setHours(0, 0, 0, 0);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const dayLabels = [];
    const dayCountsMap = {};
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      dayLabels.push({ key, label });
      dayCountsMap[key] = 0;
    }

    let totalCompletedWorkouts = 0;
    let weeklyCompletedWorkouts = 0;

    allUserWorkouts.forEach((w) => {
      totalCompletedWorkouts += w.completedCount || 0;
      (w.completedHistory || []).forEach((dt) => {
        const dateObj = new Date(dt);
        if (dateObj >= sevenDaysAgo && dateObj <= now) {
          weeklyCompletedWorkouts += 1;
          const key = dateObj.toISOString().slice(0, 10);
          if (dayCountsMap[key] !== undefined) {
            dayCountsMap[key] += 1;
          }
        }
      });
    });

    const recentHistory = allUserWorkouts
      .filter((w) => w.lastCompletedAt)
      .sort((a, b) => new Date(b.lastCompletedAt) - new Date(a.lastCompletedAt))
      .slice(0, 5);

    return res.status(200).json({
      success: true,
      count: workouts.length,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      workouts,
      stats: {
        totalPlans: total,
        totalCompletedWorkouts,
        weeklyCompletedWorkouts,
        weeklyActivity: dayLabels.map((d) => ({
          day: d.label,
          count: dayCountsMap[d.key],
        })),
        recentHistory,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single workout plan by ID
 * @route   GET /api/workouts/:id
 * @access  Private
 */
export const getWorkoutById = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    if (!verifyOwnership(workout, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this workout plan",
      });
    }

    return res.status(200).json({
      success: true,
      workout,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update a workout plan
 * @route   PUT /api/workouts/:id
 * @access  Private
 */
export const updateWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    if (!verifyOwnership(workout, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to update this workout plan",
      });
    }

    const { title, notes, days, duration, exercises } = req.body;

    if (title !== undefined) workout.title = title.trim();
    if (notes !== undefined) workout.notes = notes.trim();
    if (days !== undefined) workout.days = days;
    if (duration !== undefined) workout.duration = Number(duration);
    if (exercises !== undefined) {
      workout.exercises = exercises.map((ex) => ({
        exercise: ex.exercise || null,
        name: ex.name.trim(),
        muscleGroup: ex.muscleGroup || "General",
        sets: Number(ex.sets),
        targetWeight:
          ex.targetWeight !== undefined && ex.targetWeight !== "" && ex.targetWeight !== null
            ? Number(ex.targetWeight)
            : null,
        reps: String(ex.reps).trim(),
      }));
    }

    const updatedWorkout = await workout.save();

    return res.status(200).json({
      success: true,
      message: "Workout plan updated successfully",
      workout: updatedWorkout,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a workout plan
 * @route   DELETE /api/workouts/:id
 * @access  Private
 */
export const deleteWorkout = async (req, res, next) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found",
      });
    }

    if (!verifyOwnership(workout, req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this workout plan",
      });
    }

    await workout.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Workout plan deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};


import Exercise from "../models/Exercise.js";

/**
 * @desc    Get exercises with search, muscleGroup filtering, and pagination
 * @route   GET /api/exercises
 * @access  Public
 */
export const getExercises = async (req, res, next) => {
  try {
    const { search = "", muscleGroup = "All", page = 1, limit = 12 } = req.query;

    const query = {};

    if (muscleGroup && muscleGroup !== "All") {
      query.muscleGroup = muscleGroup;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { description: regex }, { equipment: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [exercises, total] = await Promise.all([
      Exercise.find(query).sort({ muscleGroup: 1, name: 1 }).skip(skip).limit(limitNum),
      Exercise.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: exercises.length,
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      exercises,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get a single exercise by ID
 * @route   GET /api/exercises/:id
 * @access  Public
 */
export const getExerciseById = async (req, res, next) => {
  try {
    const exercise = await Exercise.findById(req.params.id);

    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: "Exercise not found",
      });
    }

    return res.status(200).json({
      success: true,
      exercise,
    });
  } catch (error) {
    return next(error);
  }
};

import Progress from "../models/Progress.js";
import User from "../models/User.js";

/**
 * @desc    Add a new progress record (weight, body measurements, workout progress)
 * @route   POST /api/progress
 * @access  Private
 */
export const addProgress = async (req, res, next) => {
  try {
    const { date, weight, measurements, workoutTitle, workoutNote, durationMinutes } = req.body;

    const cleanMeasurements = {
      chest: measurements?.chest ? Number(measurements.chest) : null,
      waist: measurements?.waist ? Number(measurements.waist) : null,
      hips: measurements?.hips ? Number(measurements.hips) : null,
      arms: measurements?.arms ? Number(measurements.arms) : null,
      thighs: measurements?.thighs ? Number(measurements.thighs) : null,
    };

    const hasMeasurement = Object.values(cleanMeasurements).some((val) => val !== null);
    const parsedWeight = weight !== undefined && weight !== "" && weight !== null ? Number(weight) : null;

    if (!parsedWeight && !hasMeasurement && !workoutNote?.trim() && !workoutTitle?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter weight, body measurements, or workout progress notes",
      });
    }

    const record = await Progress.create({
      user: req.user._id,
      date: date ? new Date(date) : new Date(),
      weight: parsedWeight,
      measurements: cleanMeasurements,
      workoutTitle: workoutTitle ? workoutTitle.trim() : "",
      workoutNote: workoutNote ? workoutNote.trim() : "",
      durationMinutes: durationMinutes ? Number(durationMinutes) : 0,
    });

    // Keep user's current profile weight synced when a new weight is logged
    if (parsedWeight !== null) {
      await User.findByIdAndUpdate(req.user._id, { weight: parsedWeight });
    }

    return res.status(201).json({
      success: true,
      message: "Progress record saved successfully",
      record,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get progress records for the logged-in user
 * @route   GET /api/progress
 * @access  Private
 */
export const getProgress = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [records, total, allRecords] = await Promise.all([
      Progress.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 }).skip(skip).limit(limit),
      Progress.countDocuments({ user: req.user._id }),
      Progress.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 }).limit(90),
    ]);

    const latestWeightEntry = allRecords.find((record) => record.weight !== null);

    return res.status(200).json({
      success: true,
      count: records.length,
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
      latestWeight: latestWeightEntry ? latestWeightEntry.weight : req.user.weight,
      records,
      chartSeries: [...allRecords].reverse(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a progress record owned by the logged-in user
 * @route   DELETE /api/progress/:id
 * @access  Private
 */
export const deleteProgress = async (req, res, next) => {
  try {
    const record = await Progress.findById(req.params.id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Progress record not found",
      });
    }

    if (record.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to delete this record",
      });
    }

    await record.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Progress record deleted successfully",
    });
  } catch (error) {
    return next(error);
  }
};

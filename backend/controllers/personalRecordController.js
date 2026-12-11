import PersonalRecord from "../models/PersonalRecord.js";

export const getPersonalRecords = async (req, res, next) => {
  try {
    const records = await PersonalRecord.find({ user: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });

    const bestByExercise = {};
    for (const record of records) {
      const current = bestByExercise[record.exercise];
      if (!current || record.weight > current.weight) {
        bestByExercise[record.exercise] = {
          exercise: record.exercise,
          weight: record.weight,
          date: record.date,
        };
      }
    }

    return res.status(200).json({
      success: true,
      records,
      bestByExercise,
    });
  } catch (error) {
    return next(error);
  }
};

export const addPersonalRecord = async (req, res, next) => {
  try {
    const record = await PersonalRecord.create({
      user: req.user._id,
      exercise: req.body.exercise,
      weight: Number(req.body.weight),
      date: req.body.date ? new Date(req.body.date) : new Date(),
      notes: req.body.notes?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Personal record saved.",
      record,
    });
  } catch (error) {
    return next(error);
  }
};

export const deletePersonalRecord = async (req, res, next) => {
  try {
    const record = await PersonalRecord.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Personal record not found.",
      });
    }

    await record.deleteOne();
    return res.status(200).json({
      success: true,
      message: "Personal record deleted.",
    });
  } catch (error) {
    return next(error);
  }
};

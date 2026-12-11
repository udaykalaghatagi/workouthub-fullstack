import Workout from "../models/Workout.js";
import WorkoutSession from "../models/WorkoutSession.js";

const findOwnedOpenSession = async (sessionId, userId) => {
  const session = await WorkoutSession.findOne({
    _id: sessionId,
    user: userId,
    isOpen: true,
  });

  if (!session) {
    return null;
  }

  return session;
};

const getDurationSeconds = (session, endedAt = new Date()) => {
  const end = session.pausedAt || endedAt;
  const elapsed = Math.max(0, end.getTime() - session.startedAt.getTime());
  return Math.floor(Math.max(0, elapsed - session.pausedDurationMs) / 1000);
};

export const startWorkoutSession = async (req, res, next) => {
  try {
    const existing = await WorkoutSession.findOne({
      user: req.user._id,
      isOpen: true,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Finish or resume your current workout before starting another.",
        session: existing,
      });
    }

    const workout = await Workout.findOne({
      _id: req.body.workoutId,
      user: req.user._id,
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: "Workout plan not found.",
      });
    }

    const exercises = workout.exercises.map((exercise) => ({
      planExerciseId: exercise._id,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      targetWeight: exercise.targetWeight,
      sets: Array.from({ length: exercise.sets }, (_, index) => ({
        setNumber: index + 1,
        targetReps: exercise.reps,
      })),
    }));

    const session = await WorkoutSession.create({
      user: req.user._id,
      workout: workout._id,
      title: workout.title,
      exercises,
    });

    return res.status(201).json({
      success: true,
      session,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You already have an active workout session.",
      });
    }
    return next(error);
  }
};

export const getActiveWorkoutSession = async (req, res, next) => {
  try {
    const session = await WorkoutSession.findOne({
      user: req.user._id,
      isOpen: true,
    });

    return res.status(200).json({
      success: true,
      session,
      durationSeconds: session ? getDurationSeconds(session) : 0,
    });
  } catch (error) {
    return next(error);
  }
};

export const getWorkoutSessionHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const query = { user: req.user._id, status: "completed" };

    if (req.query.from || req.query.to) {
      query.endedAt = {};
      if (req.query.from) {
        const from = new Date(`${req.query.from}T00:00:00.000Z`);
        if (Number.isNaN(from.getTime())) {
          return res.status(400).json({ success: false, message: "Invalid start date." });
        }
        query.endedAt.$gte = from;
      }
      if (req.query.to) {
        const to = new Date(`${req.query.to}T23:59:59.999Z`);
        if (Number.isNaN(to.getTime())) {
          return res.status(400).json({ success: false, message: "Invalid end date." });
        }
        query.endedAt.$lte = to;
      }
      if (query.endedAt.$gte && query.endedAt.$lte && query.endedAt.$gte > query.endedAt.$lte) {
        return res.status(400).json({
          success: false,
          message: "The start date must be on or before the end date.",
        });
      }
    }

    const [sessions, total] = await Promise.all([
      WorkoutSession.find(query)
        .sort({ endedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      WorkoutSession.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      sessions: sessions.map((session) => ({
        ...session.toObject(),
        durationSeconds: getDurationSeconds(session, session.endedAt),
      })),
      total,
      page,
      pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return next(error);
  }
};

export const updateWorkoutSet = async (req, res, next) => {
  try {
    const session = await findOwnedOpenSession(req.params.id, req.user._id);
    if (!session) {
      return res.status(404).json({ success: false, message: "Active workout not found." });
    }
    if (session.status !== "active") {
      return res.status(409).json({ success: false, message: "Resume the workout before editing sets." });
    }

    const exercise = session.exercises.id(req.params.exerciseId);
    const set = exercise?.sets.id(req.params.setId);
    if (!set) {
      return res.status(404).json({ success: false, message: "Workout set not found." });
    }

    const { reps, weight, completed } = req.body;
    if (reps !== undefined) set.reps = reps === null || reps === "" ? null : Number(reps);
    if (weight !== undefined) set.weight = weight === null || weight === "" ? null : Number(weight);
    if (completed !== undefined) {
      set.completed = Boolean(completed);
      set.completedAt = set.completed ? new Date() : null;
    }

    await session.save();
    return res.status(200).json({ success: true, session });
  } catch (error) {
    return next(error);
  }
};

export const addWorkoutSet = async (req, res, next) => {
  try {
    const session = await findOwnedOpenSession(req.params.id, req.user._id);
    if (!session) {
      return res.status(404).json({ success: false, message: "Active workout not found." });
    }
    if (session.status !== "active") {
      return res.status(409).json({ success: false, message: "Resume the workout before adding sets." });
    }

    const exercise = session.exercises.id(req.params.exerciseId);
    if (!exercise) {
      return res.status(404).json({ success: false, message: "Workout exercise not found." });
    }

    exercise.sets.push({
      setNumber: exercise.sets.length + 1,
      targetReps:
        req.body.targetReps ||
        exercise.sets[exercise.sets.length - 1]?.targetReps ||
        "",
    });
    await session.save();

    return res.status(201).json({ success: true, session });
  } catch (error) {
    return next(error);
  }
};

export const pauseWorkoutSession = async (req, res, next) => {
  try {
    const session = await findOwnedOpenSession(req.params.id, req.user._id);
    if (!session) {
      return res.status(404).json({ success: false, message: "Active workout not found." });
    }
    if (session.status !== "active") {
      return res.status(409).json({ success: false, message: "Workout is not currently active." });
    }

    session.status = "paused";
    session.pausedAt = new Date();
    await session.save();
    return res.status(200).json({ success: true, session });
  } catch (error) {
    return next(error);
  }
};

export const resumeWorkoutSession = async (req, res, next) => {
  try {
    const session = await findOwnedOpenSession(req.params.id, req.user._id);
    if (!session) {
      return res.status(404).json({ success: false, message: "Active workout not found." });
    }
    if (session.status !== "paused" || !session.pausedAt) {
      return res.status(409).json({ success: false, message: "Workout is not paused." });
    }

    session.pausedDurationMs += Date.now() - session.pausedAt.getTime();
    session.pausedAt = null;
    session.status = "active";
    await session.save();
    return res.status(200).json({ success: true, session });
  } catch (error) {
    return next(error);
  }
};

export const finishWorkoutSession = async (req, res, next) => {
  try {
    const session = await findOwnedOpenSession(req.params.id, req.user._id);
    if (!session) {
      return res.status(404).json({ success: false, message: "Active workout not found." });
    }

    const completedSets = session.exercises.reduce(
      (total, exercise) => total + exercise.sets.filter((set) => set.completed).length,
      0
    );
    if (completedSets === 0) {
      return res.status(400).json({
        success: false,
        message: "Complete at least one set before finishing the workout.",
      });
    }

    const now = new Date();
    if (session.pausedAt) {
      session.pausedDurationMs += now.getTime() - session.pausedAt.getTime();
      session.pausedAt = null;
    }
    session.status = "completed";
    session.isOpen = false;
    session.endedAt = now;
    await session.save();

    if (session.workout) {
      await Workout.findOneAndUpdate(
        { _id: session.workout, user: req.user._id },
        {
          $inc: { completedCount: 1 },
          $set: { completed: true, lastCompletedAt: now },
          $push: { completedHistory: now },
        }
      );
    }

    return res.status(200).json({
      success: true,
      session,
      durationSeconds: getDurationSeconds(session, now),
    });
  } catch (error) {
    return next(error);
  }
};

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Pause,
  Play,
  Plus,
  Timer,
} from "lucide-react";
import api from "../services/api";
import Loader from "../components/Loader";

const formatDuration = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

function WorkoutSession() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSeconds, setRestSeconds] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const { data } = await api.get("/workout-sessions/active");
        if (data.session) {
          if (active) {
            setSession(data.session);
            setElapsedSeconds(data.durationSeconds || 0);
          }
        } else if (active) {
          setError("No active workout session. Start one from the Workout Planner.");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || "Could not load your workout.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (session?.status !== "active") return undefined;
    const interval = window.setInterval(() => {
      setElapsedSeconds((seconds) => seconds + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [session?.status]);

  useEffect(() => {
    if (restSeconds === null || restSeconds <= 0) return undefined;
    const timeout = window.setTimeout(() => {
      setRestSeconds((seconds) => seconds - 1);
    }, 1000);
    return () => window.clearTimeout(timeout);
  }, [restSeconds]);

  const persistSetField = async (exerciseId, setId, field, rawValue) => {
    const value = rawValue === "" ? null : Number(rawValue);
    setError("");
    try {
      const { data } = await api.patch(
        `/workout-sessions/${session._id}/sets/${exerciseId}/${setId}`,
        { [field]: value }
      );
      setSession(data.session);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save this set.");
    }
  };

  const toggleSetComplete = async (exerciseId, set) => {
    const completed = !set.completed;
    if (completed && (set.reps === null || set.reps === "" || set.reps === undefined)) {
      setError("Enter the completed repetitions before completing this set.");
      return;
    }

    setError("");
    try {
      const { data } = await api.patch(
        `/workout-sessions/${session._id}/sets/${exerciseId}/${set._id}`,
        {
          reps: set.reps === "" ? null : set.reps,
          weight: set.weight === "" ? null : set.weight,
          completed,
        }
      );
      setSession(data.session);
      if (completed) setRestSeconds(90);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update this set.");
    }
  };

  const addSet = async (exerciseId) => {
    setError("");
    try {
      const { data } = await api.post(
        `/workout-sessions/${session._id}/exercises/${exerciseId}/sets`
      );
      setSession(data.session);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not add another set.");
    }
  };

  const changeSessionState = async (action) => {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/workout-sessions/${session._id}/${action}`);
      setSession(data.session);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update the workout.");
    } finally {
      setBusy(false);
    }
  };

  const finishWorkout = async () => {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/workout-sessions/${session._id}/finish`);
      navigate("/workout-history", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not finish the workout.");
      setBusy(false);
    }
  };

  if (loading) return <Loader message="Restoring your workout..." />;

  if (!session) {
    return (
      <div className="space-y-4 rounded-2xl border border-neutral-800 bg-[#171717] p-8 text-center">
        {error && <p className="text-sm text-red-400">{error}</p>}
        <p className="text-white">Choose a workout plan to start tracking a session.</p>
        <Link
          to="/workouts"
          className="inline-flex rounded-xl bg-[#FF6B00] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Open Workout Planner
        </Link>
      </div>
    );
  }

  const paused = session.status === "paused";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-neutral-800 bg-[#171717] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6B00]">
            {paused ? "Workout paused" : "Workout in progress"}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">{session.title}</h1>
          <p className="mt-2 inline-flex items-center gap-2 text-sm text-[#A3A3A3]">
            <Clock className="h-4 w-4 text-[#FF6B00]" />
            Elapsed: {formatDuration(elapsedSeconds)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => changeSessionState(paused ? "resume" : "pause")}
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={finishWorkout}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            Finish Workout
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {restSeconds !== null && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FF6B00]/30 bg-[#FF6B00]/10 p-4">
          <div className="flex items-center gap-3 text-white">
            <Timer className="h-5 w-5 text-[#FF6B00]" />
            <span className="font-semibold">
              Rest timer: {formatDuration(restSeconds)}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRestSeconds((seconds) => seconds + 30)}
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-white"
            >
              +30 sec
            </button>
            <button
              type="button"
              onClick={() => setRestSeconds(null)}
              className="rounded-lg border border-neutral-700 px-3 py-1.5 text-xs text-white"
            >
              Skip rest
            </button>
          </div>
        </div>
      )}

      <div className="space-y-5">
        {session.exercises.map((exercise) => (
          <section
            key={exercise._id}
            className="rounded-2xl border border-neutral-800 bg-[#171717] p-5 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">{exercise.name}</h2>
                <p className="text-xs text-[#A3A3A3]">{exercise.muscleGroup}</p>
              </div>
              {exercise.targetWeight !== null && exercise.targetWeight !== undefined && (
                <span className="rounded-lg bg-[#0B0B0B] px-3 py-1.5 text-xs text-[#A3A3A3]">
                  Target: {exercise.targetWeight} kg
                </span>
              )}
            </div>

            <div className="space-y-3">
              {exercise.sets.map((set) => (
                <div
                  key={set._id}
                  className="grid grid-cols-1 items-end gap-3 rounded-xl bg-[#0B0B0B] p-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
                >
                  <div className="text-sm font-semibold text-white">
                    Set {set.setNumber}
                    <p className="text-xs font-normal text-[#A3A3A3]">
                      Target: {set.targetReps || "—"} reps
                    </p>
                  </div>
                  <label className="text-xs text-[#A3A3A3]">
                    Actual reps
                    <input
                      type="number"
                      min="0"
                      max="1000"
                      value={set.reps ?? ""}
                      disabled={paused}
                      onChange={(event) => {
                        const value = event.target.value;
                        setSession((current) => ({
                          ...current,
                          exercises: current.exercises.map((item) =>
                            item._id !== exercise._id
                              ? item
                              : {
                                  ...item,
                                  sets: item.sets.map((currentSet) =>
                                    currentSet._id === set._id
                                      ? { ...currentSet, reps: value === "" ? null : Number(value) }
                                      : currentSet
                                  ),
                                }
                          ),
                        }));
                      }}
                      onBlur={(event) =>
                        persistSetField(exercise._id, set._id, "reps", event.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-neutral-700 bg-[#171717] px-3 py-2 text-sm text-white disabled:opacity-50"
                    />
                  </label>
                  <label className="text-xs text-[#A3A3A3]">
                    Weight (kg)
                    <input
                      type="number"
                      min="0"
                      max="2000"
                      step="0.5"
                      value={set.weight ?? ""}
                      disabled={paused}
                      onChange={(event) => {
                        const value = event.target.value;
                        setSession((current) => ({
                          ...current,
                          exercises: current.exercises.map((item) =>
                            item._id !== exercise._id
                              ? item
                              : {
                                  ...item,
                                  sets: item.sets.map((currentSet) =>
                                    currentSet._id === set._id
                                      ? { ...currentSet, weight: value === "" ? null : Number(value) }
                                      : currentSet
                                  ),
                                }
                          ),
                        }));
                      }}
                      onBlur={(event) =>
                        persistSetField(exercise._id, set._id, "weight", event.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-neutral-700 bg-[#171717] px-3 py-2 text-sm text-white disabled:opacity-50"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={paused}
                    onClick={() => toggleSetComplete(exercise._id, set)}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                      set.completed
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-[#FF6B00] text-white"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {set.completed ? "Done" : "Complete"}
                  </button>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={paused}
              onClick={() => addSet(exercise._id)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Set
            </button>
          </section>
        ))}
      </div>
    </div>
  );
}

export default WorkoutSession;

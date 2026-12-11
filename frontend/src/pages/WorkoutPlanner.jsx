import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  Calendar,
  AlertCircle,
  X,
  Play,
} from "lucide-react";
import api from "../services/api";
import Loader from "../components/Loader";

const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const emptyForm = {
  title: "",
  notes: "",
  duration: 45,
  days: ["Monday", "Wednesday", "Friday"],
  exercises: [],
};

function WorkoutPlanner() {
  const navigate = useNavigate();
  const [workouts, setWorkouts] = useState([]);
  const [libraryExercises, setLibraryExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [startingWorkoutId, setStartingWorkoutId] = useState(null);

  // Draft exercise input state
  const [draftExercise, setDraftExercise] = useState({
    exercise: "",
    name: "",
    muscleGroup: "Chest",
    sets: 3,
    reps: "10-12",
    targetWeight: "",
  });

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [workoutsRes, exercisesRes] = await Promise.all([
        api.get("/workouts"),
        api.get("/exercises?limit=50"),
      ]);
      setWorkouts(workoutsRes.data.workouts || []);
      setLibraryExercises(exercisesRes.data.exercises || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load workout plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (workout) => {
    setEditingId(workout._id);
    setFormData({
      title: workout.title,
      notes: workout.notes || "",
      duration: workout.duration,
      days: workout.days || [],
      exercises: (workout.exercises || []).map((ex) => ({
        exercise: ex.exercise || null,
        name: ex.name,
        muscleGroup: ex.muscleGroup || "General",
        sets: ex.sets,
        reps: ex.reps,
        targetWeight: ex.targetWeight ?? "",
      })),
    });
    setError("");
    setShowForm(true);
  };

  const toggleDay = (day) => {
    setFormData((prev) => {
      const exists = prev.days.includes(day);
      return {
        ...prev,
        days: exists ? prev.days.filter((d) => d !== day) : [...prev.days, day],
      };
    });
  };

  const handleLibraryPick = (exerciseId) => {
    const found = libraryExercises.find((item) => item._id === exerciseId);
    if (!found) {
      setDraftExercise((prev) => ({ ...prev, exercise: "" }));
      return;
    }
    setDraftExercise({
      exercise: found._id,
      name: found.name,
      muscleGroup: found.muscleGroup,
      sets: found.defaultSets || 3,
      reps: found.defaultReps || "10-12",
      targetWeight: "",
    });
  };

  const handleAddExerciseToPlan = () => {
    if (!draftExercise.name.trim()) {
      setError("Enter an exercise name or select one from the library.");
      return;
    }
    setError("");
    setFormData((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        {
          exercise: draftExercise.exercise || null,
          name: draftExercise.name.trim(),
          muscleGroup: draftExercise.muscleGroup || "General",
          sets: Number(draftExercise.sets) || 3,
          reps: String(draftExercise.reps || "10"),
          targetWeight:
            draftExercise.targetWeight === "" ? null : Number(draftExercise.targetWeight),
        },
      ],
    }));
    setDraftExercise({
      exercise: "",
      name: "",
      muscleGroup: "Chest",
      sets: 3,
      reps: "10-12",
      targetWeight: "",
    });
  };

  const handleRemoveExercise = (index) => {
    setFormData((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!formData.title.trim()) {
      setError("Workout title is required.");
      return;
    }
    if (formData.days.length === 0) {
      setError("Please select at least one workout day.");
      return;
    }
    if (formData.exercises.length === 0) {
      setError("Please add at least one exercise to the workout plan.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const { data } = await api.put(`/workouts/${editingId}`, formData);
        setWorkouts((prev) =>
          prev.map((item) => (item._id === editingId ? data.workout : item))
        );
        setFeedback("Workout plan updated in database.");
      } else {
        const { data } = await api.post("/workouts", formData);
        setWorkouts((prev) => [data.workout, ...prev]);
        setFeedback("Workout plan created and saved to database.");
      }
      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save workout plan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this workout plan?")) return;
    setError("");
    setFeedback("");
    try {
      await api.delete(`/workouts/${id}`);
      setWorkouts((prev) => prev.filter((item) => item._id !== id));
      setFeedback("Workout plan deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete workout plan.");
    }
  };

  const handleStartWorkout = async (id) => {
    setError("");
    setStartingWorkoutId(id);
    try {
      await api.post("/workout-sessions", { workoutId: id });
      navigate("/workout-session");
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.session) {
        navigate("/workout-session");
      } else {
        setError(err.response?.data?.message || "Failed to start workout.");
      }
    } finally {
      setStartingWorkoutId(null);
    }
  };

  if (loading) {
    return <Loader message="Loading your workout plans..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Workout Planner</h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Create, schedule, edit, and complete your custom workout routines.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-sm font-semibold text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Workout Plan</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Create / Edit Workout Plan Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#171717] border border-neutral-800 rounded-2xl p-6 space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              {editingId ? "Edit Workout Plan" : "Create Workout Plan"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-lg text-[#A3A3A3] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                Workout Title
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Upper Body Push Day"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={5}
                max={300}
                required
                value={formData.duration}
                onChange={(e) =>
                  setFormData({ ...formData, duration: Number(e.target.value) })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Warm up 10 minutes before main lifts..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          {/* Select Workout Days */}
          <div>
            <label className="block text-sm font-medium text-[#A3A3A3] mb-2">
              Select Workout Days
            </label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => {
                const active = formData.days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      active
                        ? "bg-[#FF6B00] text-white"
                        : "bg-[#0B0B0B] text-[#A3A3A3] border border-neutral-800 hover:text-white"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Add Exercises Builder */}
          <div className="p-4 rounded-xl bg-[#0B0B0B] border border-neutral-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Add Exercises to Plan</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <select
                value={draftExercise.exercise}
                onChange={(e) => handleLibraryPick(e.target.value)}
                className="lg:col-span-2 px-3 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              >
                <option value="">-- Pick from Exercise Library (or type custom) --</option>
                {libraryExercises.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.name} ({ex.muscleGroup})
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={draftExercise.name}
                onChange={(e) =>
                  setDraftExercise({ ...draftExercise, name: e.target.value })
                }
                placeholder="Exercise name"
                className="px-3 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />

              <input
                type="number"
                min={1}
                max={50}
                value={draftExercise.sets}
                onChange={(e) =>
                  setDraftExercise({ ...draftExercise, sets: Number(e.target.value) })
                }
                placeholder="Sets"
                className="px-3 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />

              <input
                type="number"
                min={0}
                max={2000}
                step="0.5"
                value={draftExercise.targetWeight}
                onChange={(e) =>
                  setDraftExercise({ ...draftExercise, targetWeight: e.target.value })
                }
                placeholder="Target kg"
                aria-label="Target weight in kilograms"
                className="px-3 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />

              <div className="flex gap-2">
                <input
                  type="text"
                  value={draftExercise.reps}
                  onChange={(e) =>
                    setDraftExercise({ ...draftExercise, reps: e.target.value })
                  }
                  placeholder="Reps (e.g. 10-12)"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
                />
                <button
                  type="button"
                  onClick={handleAddExerciseToPlan}
                  className="px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-sm font-semibold text-white shrink-0"
                >
                  Add
                </button>
              </div>
            </div>

            {formData.exercises.length > 0 && (
              <div className="space-y-2 pt-2">
                {formData.exercises.map((ex, idx) => (
                  <div
                    key={`${ex.name}-${idx}`}
                    className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-white">{ex.name}</span>
                      <span className="text-[#A3A3A3] ml-2">
                        ({ex.sets} sets &times; {ex.reps} reps
                        {ex.targetWeight !== null && ex.targetWeight !== undefined
                          ? ` · ${ex.targetWeight} kg target`
                          : ""}
                        )
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveExercise(idx)}
                      className="text-red-400 hover:text-red-300 p-1"
                      title="Remove exercise"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] disabled:opacity-60 text-sm font-semibold text-white transition-colors"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Save Changes"
                : "Save Workout Plan"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm font-medium text-[#A3A3A3] hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Saved Workout Plans */}
      {workouts.length === 0 ? (
        <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-10 text-center">
          <Calendar className="w-10 h-10 text-[#FF6B00] mx-auto mb-3 opacity-80" />
          <h3 className="text-lg font-semibold text-white">No workout plans yet</h3>
          <p className="text-sm text-[#A3A3A3] mt-1 mb-5">
            Create your first custom workout plan to organize your weekly training.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="px-5 py-2.5 rounded-xl bg-[#FF6B00] text-sm font-semibold text-white"
          >
            Create First Plan
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {workouts.map((workout) => (
            <div
              key={workout._id}
              className="bg-[#171717] border border-neutral-800 rounded-2xl p-6 flex flex-col justify-between space-y-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-white">{workout.title}</h3>
                    {workout.notes && (
                      <p className="text-xs text-[#A3A3A3] mt-1">{workout.notes}</p>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 ${
                      workout.completedCount > 0
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-[#FF6B00]/15 text-[#FF6B00]"
                    }`}
                  >
                    {workout.completedCount > 0
                      ? `Completed (${workout.completedCount}x)`
                      : "Planned"}
                  </span>
                </div>

                {/* Days & Duration */}
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0B0B] text-xs text-[#A3A3A3]">
                    <Clock className="w-3.5 h-3.5 text-[#FF6B00]" />
                    {workout.duration} mins
                  </span>
                  {(workout.days || []).map((day) => (
                    <span
                      key={day}
                      className="px-2.5 py-1 rounded-lg bg-[#0B0B0B] border border-neutral-800 text-xs text-white"
                    >
                      {day.slice(0, 3)}
                    </span>
                  ))}
                </div>

                {/* Exercises List */}
                <div className="mt-4 space-y-2">
                  {(workout.exercises || []).map((ex, idx) => (
                    <div
                      key={ex._id || idx}
                      className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm"
                    >
                      <span className="text-white font-medium">{ex.name}</span>
                      <span className="text-xs text-[#A3A3A3]">
                        {ex.sets} sets &times; {ex.reps} reps
                        {ex.targetWeight !== null && ex.targetWeight !== undefined
                          ? ` · ${ex.targetWeight} kg`
                          : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={startingWorkoutId !== null}
                  onClick={() => handleStartWorkout(workout._id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors disabled:opacity-50"
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {startingWorkoutId === workout._id ? "Starting..." : "Start Workout"}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditForm(workout)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B0B0B] border border-neutral-800 hover:border-[#FF6B00] text-xs font-medium text-white transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(workout._id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B0B0B] border border-neutral-800 hover:border-red-500 text-xs font-medium text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default WorkoutPlanner;

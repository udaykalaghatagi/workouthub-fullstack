import { useEffect, useState } from "react";
import {
  Search,
  Dumbbell,
  ExternalLink,
  X,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Loader from "../components/Loader";

const MUSCLE_GROUPS = [
  "All",
  "Chest",
  "Back",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Legs",
  "Abs",
  "Arms",
];
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80";

function ExercisesContent() {
  const [exercises, setExercises] = useState([]);
  const [search, setSearch] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedExercise, setSelectedExercise] = useState(null);

  useEffect(() => {
    const fetchExercises = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/exercises", {
          params: {
            search: search.trim(),
            muscleGroup,
            page,
            limit: 9,
          },
        });
        setExercises(data.exercises || []);
        setTotalPages(data.pages || 1);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load exercises.");
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchExercises, 200);
    return () => clearTimeout(timer);
  }, [search, muscleGroup, page]);

  const handleGroupChange = (group) => {
    setMuscleGroup(group);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Exercise Library</h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Search movements, filter by muscle group, and review form instructions.
        </p>
      </div>

      {/* Search & Muscle Group Filters */}
      <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search exercises by name, description, or equipment..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {MUSCLE_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => handleGroupChange(group)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                muscleGroup === group
                  ? "bg-[#FF6B00] text-white"
                  : "bg-[#0B0B0B] text-[#A3A3A3] border border-neutral-800 hover:text-white"
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loader message="Loading exercises..." />
      ) : exercises.length === 0 ? (
        <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-10 text-center">
          <Dumbbell className="w-10 h-10 text-[#FF6B00] mx-auto mb-3 opacity-80" />
          <h3 className="text-lg font-semibold text-white">No exercises found</h3>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Try clearing your search filter or run the backend seed script to populate exercises.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exercises.map((exercise) => (
              <div
                key={exercise._id}
                className="bg-[#171717] border border-neutral-800 rounded-2xl overflow-hidden flex flex-col hover:border-[#FF6B00]/60 transition-colors"
              >
                <div className="h-44 relative overflow-hidden bg-[#0B0B0B]">
                  <img
                    src={exercise.imageUrl || FALLBACK_IMAGE}
                    alt={exercise.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#0B0B0B]/85 text-xs font-semibold text-[#FF6B00]">
                    {exercise.muscleGroup}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0B0B0B]/85 text-xs text-white">
                    {exercise.difficulty}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-white">{exercise.name}</h3>
                  <p className="text-xs text-[#A3A3A3] mt-1 mb-3">
                    {exercise.equipment} &bull; {exercise.defaultSets} sets &times;{" "}
                    {exercise.defaultReps} reps
                  </p>
                  <p className="text-sm text-[#A3A3A3] line-clamp-2 flex-1">
                    {exercise.description}
                  </p>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedExercise(exercise)}
                      className="flex-1 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-xs font-semibold text-white transition-colors"
                    >
                      View Instructions
                    </button>
                    {exercise.demoUrl && (
                      <a
                        href={exercise.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-[#A3A3A3] hover:text-white"
                        title="Watch Exercise Demonstration"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#171717] border border-neutral-800 text-xs font-medium text-white disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>
              <span className="text-xs text-[#A3A3A3]">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#171717] border border-neutral-800 text-xs font-medium text-white disabled:opacity-40"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Exercise Detail Modal */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="max-w-xl w-full bg-[#171717] border border-neutral-800 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="relative h-52 bg-[#0B0B0B] shrink-0">
              <img
                src={selectedExercise.imageUrl || FALLBACK_IMAGE}
                alt={selectedExercise.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedExercise(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-[#0B0B0B]/85 text-white hover:text-[#FF6B00]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] text-xs font-semibold mb-2">
                  {selectedExercise.muscleGroup} &bull; {selectedExercise.difficulty}
                </span>
                <h2 className="text-2xl font-bold text-white">{selectedExercise.name}</h2>
                <p className="text-sm text-[#A3A3A3] mt-2">
                  {selectedExercise.description}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-[#0B0B0B] border border-neutral-800">
                  <p className="text-xs text-[#A3A3A3]">Recommended Sets</p>
                  <p className="text-base font-bold text-white mt-0.5">
                    {selectedExercise.defaultSets}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#0B0B0B] border border-neutral-800">
                  <p className="text-xs text-[#A3A3A3]">Repetitions</p>
                  <p className="text-base font-bold text-white mt-0.5">
                    {selectedExercise.defaultReps}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#0B0B0B] border border-neutral-800">
                  <p className="text-xs text-[#A3A3A3]">Equipment</p>
                  <p className="text-sm font-bold text-white mt-0.5 truncate">
                    {selectedExercise.equipment}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-3">
                  Step-by-Step Instructions
                </h3>
                <ol className="space-y-2.5 text-sm text-[#A3A3A3] list-decimal list-inside">
                  {(selectedExercise.instructions || []).map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {selectedExercise.demoUrl && (
                <a
                  href={selectedExercise.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-sm font-semibold text-white transition-colors"
                >
                  <span>Watch Demonstration</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Exercises() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <ExercisesContent />;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <ExercisesContent />
      </main>
      <Footer />
    </div>
  );
}

export default Exercises;

import { useEffect, useState } from "react";
import { AlertCircle, CalendarDays, Clock } from "lucide-react";
import api from "../services/api";
import Loader from "../components/Loader";

const formatDuration = (totalSeconds = 0) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
};

function WorkoutHistory() {
  const [sessions, setSessions] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchHistory = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await api.get("/workout-sessions", {
          params: {
            limit: 10,
            page,
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
          },
        });
        if (active) {
          setSessions(data.sessions || []);
          setPages(data.pages || 1);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || "Could not load workout history.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchHistory();
    return () => {
      active = false;
    };
  }, [from, to, page]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Workout History</h1>
        <p className="mt-1 text-sm text-[#A3A3A3]">
          Review completed sessions, duration, sets, reps, and recorded weights.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-neutral-800 bg-[#171717] p-5 sm:grid-cols-3">
        <label className="text-xs text-[#A3A3A3]">
          From
          <input
            type="date"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value);
              setPage(1);
            }}
            className="mt-1 w-full rounded-xl border border-neutral-800 bg-[#0B0B0B] px-3 py-2.5 text-sm text-white"
          />
        </label>
        <label className="text-xs text-[#A3A3A3]">
          To
          <input
            type="date"
            value={to}
            onChange={(event) => {
              setTo(event.target.value);
              setPage(1);
            }}
            className="mt-1 w-full rounded-xl border border-neutral-800 bg-[#0B0B0B] px-3 py-2.5 text-sm text-white"
          />
        </label>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              setFrom("");
              setTo("");
              setPage(1);
            }}
            className="w-full rounded-xl border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Clear dates
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {loading ? (
        <Loader message="Loading your workout history..." />
      ) : sessions.length === 0 ? (
        <div className="rounded-2xl border border-neutral-800 bg-[#171717] p-10 text-center text-sm text-[#A3A3A3]">
          No completed sessions found for these dates.
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <article
              key={session._id}
              className="rounded-2xl border border-neutral-800 bg-[#171717] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">{session.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#A3A3A3]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-[#FF6B00]" />
                      {new Date(session.endedAt).toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#FF6B00]" />
                      {formatDuration(session.durationSeconds)}
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
                  {session.exercises.reduce(
                    (count, exercise) =>
                      count + exercise.sets.filter((set) => set.completed).length,
                    0
                  )}{" "}
                  completed sets
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {session.exercises.map((exercise) => (
                  <div key={exercise._id}>
                    <h3 className="text-sm font-semibold text-white">{exercise.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {exercise.sets.map((set) => (
                        <span
                          key={set._id}
                          className={`rounded-lg px-3 py-2 text-xs ${
                            set.completed
                              ? "bg-[#0B0B0B] text-[#A3A3A3]"
                              : "bg-neutral-800/60 text-neutral-500 line-through"
                          }`}
                        >
                          Set {set.setNumber}: {set.reps ?? "—"} reps
                          {set.weight !== null && set.weight !== undefined
                            ? ` · ${set.weight} kg`
                            : ""}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && pages > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-[#A3A3A3]">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            disabled={page === pages}
            onClick={() => setPage((current) => Math.min(pages, current + 1))}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default WorkoutHistory;

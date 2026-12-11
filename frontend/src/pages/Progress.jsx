import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import api from "../services/api";
import Loader from "../components/Loader";

function Progress() {
  const [records, setRecords] = useState([]);
  const [chartSeries, setChartSeries] = useState([]);
  const [personalRecords, setPersonalRecords] = useState([]);
  const [personalBests, setPersonalBests] = useState({});
  const [recordSaving, setRecordSaving] = useState(false);
  const [timeframe, setTimeframe] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [recordForm, setRecordForm] = useState({
    exercise: "Bench Press",
    weight: "",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  const [formData, setFormData] = useState({
    date: new Date().toISOString().slice(0, 10),
    weight: "",
    chest: "",
    waist: "",
    hips: "",
    arms: "",
    thighs: "",
    workoutTitle: "",
    durationMinutes: "",
    workoutNote: "",
  });

  const fetchProgress = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/progress");
      setRecords(data.records || []);
      setChartSeries(data.chartSeries || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load progress records.");
    } finally {
      setLoading(false);
    }
  };

  const fetchPersonalRecords = async () => {
    try {
      const { data } = await api.get("/personal-records");
      setPersonalRecords(data.records || []);
      setPersonalBests(data.bestByExercise || {});
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load personal records.");
    }
  };

  useEffect(() => {
    fetchProgress();
    fetchPersonalRecords();
  }, []);

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    setRecordSaving(true);
    try {
      const { data } = await api.post("/personal-records", {
        ...recordForm,
        weight: Number(recordForm.weight),
      });
      setPersonalRecords((previous) =>
        [data.record, ...previous].sort((a, b) => new Date(b.date) - new Date(a.date))
      );
      await fetchPersonalRecords();
      setFeedback("Personal record saved.");
      setRecordForm((previous) => ({
        ...previous,
        weight: "",
        date: new Date().toISOString().slice(0, 10),
        notes: "",
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save personal record.");
    } finally {
      setRecordSaving(false);
    }
  };

  const handleDeletePersonalRecord = async (id) => {
    if (!window.confirm("Delete this personal record?")) return;
    setError("");
    setFeedback("");
    try {
      await api.delete(`/personal-records/${id}`);
      await fetchPersonalRecords();
      setFeedback("Personal record deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete personal record.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    setSaving(true);

    try {
      const payload = {
        date: formData.date,
        weight: formData.weight ? Number(formData.weight) : null,
        measurements: {
          chest: formData.chest ? Number(formData.chest) : null,
          waist: formData.waist ? Number(formData.waist) : null,
          hips: formData.hips ? Number(formData.hips) : null,
          arms: formData.arms ? Number(formData.arms) : null,
          thighs: formData.thighs ? Number(formData.thighs) : null,
        },
        workoutTitle: formData.workoutTitle.trim(),
        durationMinutes: formData.durationMinutes ? Number(formData.durationMinutes) : 0,
        workoutNote: formData.workoutNote.trim(),
      };

      const { data } = await api.post("/progress", payload);
      setRecords((prev) => [data.record, ...prev]);
      setChartSeries((prev) =>
        [...prev, data.record].sort((a, b) => new Date(a.date) - new Date(b.date))
      );
      setFeedback("Progress record saved to MongoDB!");
      setFormData({
        date: new Date().toISOString().slice(0, 10),
        weight: "",
        chest: "",
        waist: "",
        hips: "",
        arms: "",
        thighs: "",
        workoutTitle: "",
        durationMinutes: "",
        workoutNote: "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save progress record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this progress record?")) return;
    setError("");
    setFeedback("");
    try {
      await api.delete(`/progress/${id}`);
      setRecords((prev) => prev.filter((r) => r._id !== id));
      setChartSeries((prev) => prev.filter((r) => r._id !== id));
      setFeedback("Progress record deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete progress record.");
    }
  };

  const cutoffDays = timeframe === "weekly" ? 7 : 30;
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - cutoffDays);

  const filteredSeries = chartSeries.filter((item) => new Date(item.date) >= cutoffDate);
  const weightPoints = filteredSeries.filter((item) => item.weight !== null);
  const measurementPoints = filteredSeries.filter(
    (item) =>
      ["chest", "waist", "hips", "arms", "thighs"].some(
        (measurement) => item.measurements?.[measurement] !== null && item.measurements?.[measurement] !== undefined
      )
  );

  const weightChartData = {
    labels: weightPoints.map((p) =>
      new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    ),
    datasets: [
      {
        label: "Body Weight (kg)",
        data: weightPoints.map((p) => p.weight),
        borderColor: "#FF6B00",
        backgroundColor: "rgba(255, 107, 0, 0.15)",
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const measurementChartData = {
    labels: measurementPoints.map((p) =>
      new Date(p.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    ),
    datasets: [
      {
        label: "Chest (cm)",
        data: measurementPoints.map((p) => p.measurements?.chest ?? null),
        borderColor: "#FF6B00",
        tension: 0.3,
      },
      {
        label: "Waist (cm)",
        data: measurementPoints.map((p) => p.measurements?.waist ?? null),
        borderColor: "#FFFFFF",
        tension: 0.3,
      },
      {
        label: "Hips (cm)",
        data: measurementPoints.map((p) => p.measurements?.hips ?? null),
        borderColor: "#38BDF8",
        tension: 0.3,
      },
      {
        label: "Arms (cm)",
        data: measurementPoints.map((p) => p.measurements?.arms ?? null),
        borderColor: "#A78BFA",
        tension: 0.3,
      },
      {
        label: "Thighs (cm)",
        data: measurementPoints.map((p) => p.measurements?.thighs ?? null),
        borderColor: "#34D399",
        tension: 0.3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: "#A3A3A3" } } },
    scales: {
      x: { ticks: { color: "#A3A3A3" }, grid: { color: "rgba(255,255,255,0.05)" } },
      y: { ticks: { color: "#A3A3A3" }, grid: { color: "rgba(255,255,255,0.05)" } },
    },
  };

  if (loading) {
    return <Loader message="Loading your progress tracker..." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Progress Tracker</h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Log body weight, measurements, and workout milestones to visualize your journey.
        </p>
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

      {/* Log Progress Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#171717] border border-neutral-800 rounded-2xl p-6 space-y-5"
      >
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Plus className="w-5 h-5 text-[#FF6B00]" />
          <span>Record New Progress</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#A3A3A3] mb-1">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Body Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              min="20"
              max="500"
              value={formData.weight}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              placeholder="e.g., 74.5"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Workout Title (Optional)
            </label>
            <input
              type="text"
              value={formData.workoutTitle}
              onChange={(e) => setFormData({ ...formData, workoutTitle: e.target.value })}
              placeholder="e.g., Leg Day PR"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#A3A3A3] mb-1">
              Session Duration (mins)
            </label>
            <input
              type="number"
              min="0"
              max="600"
              value={formData.durationMinutes}
              onChange={(e) =>
                setFormData({ ...formData, durationMinutes: e.target.value })
              }
              placeholder="e.g., 55"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { key: "chest", label: "Chest (cm)" },
            { key: "waist", label: "Waist (cm)" },
            { key: "hips", label: "Hips (cm)" },
            { key: "arms", label: "Arms (cm)" },
            { key: "thighs", label: "Thighs (cm)" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1">
                {field.label}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData[field.key]}
                onChange={(e) =>
                  setFormData({ ...formData, [field.key]: e.target.value })
                }
                placeholder="cm"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-xs font-medium text-[#A3A3A3] mb-1">
            Workout Progress Notes
          </label>
          <textarea
            rows={2}
            value={formData.workoutNote}
            onChange={(e) => setFormData({ ...formData, workoutNote: e.target.value })}
            placeholder="Record personal bests, energy levels, or lift weights..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] disabled:opacity-60 text-sm font-semibold text-white transition-colors"
        >
          {saving ? "Saving..." : "Save Progress Record"}
        </button>
      </form>

      <section className="bg-[#171717] border border-neutral-800 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-white">Personal Records</h2>
          <p className="mt-1 text-sm text-[#A3A3A3]">
            Log lift attempts to compare your best and latest recorded weights.
          </p>
        </div>

        <form onSubmit={handleRecordSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={recordForm.exercise}
            onChange={(e) => setRecordForm({ ...recordForm, exercise: e.target.value })}
            className="rounded-xl bg-[#0B0B0B] border border-neutral-800 px-3 py-2.5 text-sm text-white"
          >
            {["Bench Press", "Squat", "Deadlift", "Shoulder Press", "Bicep Curl"].map((lift) => (
              <option key={lift} value={lift}>{lift}</option>
            ))}
          </select>
          <input
            required
            type="number"
            min="0"
            max="2000"
            step="0.5"
            value={recordForm.weight}
            onChange={(e) => setRecordForm({ ...recordForm, weight: e.target.value })}
            placeholder="Weight (kg)"
            className="rounded-xl bg-[#0B0B0B] border border-neutral-800 px-3 py-2.5 text-sm text-white"
          />
          <input
            required
            type="date"
            value={recordForm.date}
            onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })}
            className="rounded-xl bg-[#0B0B0B] border border-neutral-800 px-3 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            maxLength="300"
            value={recordForm.notes}
            onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
            placeholder="Notes (optional)"
            className="rounded-xl bg-[#0B0B0B] border border-neutral-800 px-3 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={recordSaving}
            className="rounded-xl bg-[#FF6B00] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {recordSaving ? "Saving..." : "Add Record"}
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {["Bench Press", "Squat", "Deadlift", "Shoulder Press", "Bicep Curl"].map((lift) => {
            const latest = personalRecords.find((record) => record.exercise === lift);
            const best = personalBests[lift];
            return (
              <div key={lift} className="rounded-xl border border-neutral-800 bg-[#0B0B0B] p-4">
                <h3 className="text-sm font-semibold text-white">{lift}</h3>
                <p className="mt-2 text-xs text-[#A3A3A3]">
                  Best: <span className="font-bold text-[#FF6B00]">{best ? `${best.weight} kg` : "—"}</span>
                </p>
                <p className="mt-1 text-xs text-[#A3A3A3]">
                  Latest: <span className="font-semibold text-white">{latest ? `${latest.weight} kg` : "—"}</span>
                </p>
              </div>
            );
          })}
        </div>

        {personalRecords.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-white">Previous Attempts</h3>
            {personalRecords.map((record) => (
              <div
                key={record._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#0B0B0B] px-4 py-3"
              >
                <div>
                  <span className="text-sm font-semibold text-white">{record.exercise}</span>
                  <span className="ml-3 text-sm text-[#FF6B00]">{record.weight} kg</span>
                  <span className="ml-3 text-xs text-[#A3A3A3]">
                    {new Date(record.date).toLocaleDateString()}
                  </span>
                  {record.notes && <p className="mt-1 text-xs text-[#A3A3A3]">{record.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePersonalRecord(record._id)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Progress Charts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#FF6B00]" />
            <span>Progress Charts</span>
          </h2>
          <div className="inline-flex rounded-xl bg-[#171717] border border-neutral-800 p-1">
            <button
              type="button"
              onClick={() => setTimeframe("weekly")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                timeframe === "weekly" ? "bg-[#FF6B00] text-white" : "text-[#A3A3A3]"
              }`}
            >
              Weekly (7d)
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("monthly")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
                timeframe === "monthly" ? "bg-[#FF6B00] text-white" : "text-[#A3A3A3]"
              }`}
            >
              Monthly (30d)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white mb-4">Weight Trend</h3>
            <div className="h-64">
              {weightPoints.length > 0 ? (
                <Line data={weightChartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-[#A3A3A3] border border-dashed border-neutral-800 rounded-xl">
                  No weight data in this timeframe.
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white mb-4">
              Body Measurements Trend
            </h3>
            <div className="h-64">
              {measurementPoints.length > 0 ? (
                <Line data={measurementChartData} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-[#A3A3A3] border border-dashed border-neutral-800 rounded-xl">
                  No waist/chest measurements in this timeframe.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Historical Records */}
      <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4">Historical Records</h2>

        {records.length === 0 ? (
          <p className="text-sm text-[#A3A3A3]">
            No progress records logged yet. Use the form above to add your first entry.
          </p>
        ) : (
          <div className="space-y-3">
            {records.map((rec) => (
              <div
                key={rec._id}
                className="p-4 rounded-xl bg-[#0B0B0B] border border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold text-[#FF6B00]">
                      {new Date(rec.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    {rec.weight && (
                      <span className="text-sm font-bold text-white">
                        {rec.weight} kg
                      </span>
                    )}
                    {rec.workoutTitle && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#171717] text-white border border-neutral-700">
                        {rec.workoutTitle}
                        {rec.durationMinutes ? ` (${rec.durationMinutes}m)` : ""}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-3 text-xs text-[#A3A3A3]">
                    {rec.measurements?.chest && <span>Chest: {rec.measurements.chest}cm</span>}
                    {rec.measurements?.waist && <span>Waist: {rec.measurements.waist}cm</span>}
                    {rec.measurements?.hips && <span>Hips: {rec.measurements.hips}cm</span>}
                    {rec.measurements?.arms && <span>Arms: {rec.measurements.arms}cm</span>}
                    {rec.measurements?.thighs && <span>Thighs: {rec.measurements.thighs}cm</span>}
                  </div>

                  {rec.workoutNote && (
                    <p className="text-sm text-[#A3A3A3] pt-1">{rec.workoutNote}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(rec._id)}
                  className="self-start sm:self-center p-2 rounded-lg text-red-400 hover:bg-red-500/10"
                  title="Delete record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Progress;

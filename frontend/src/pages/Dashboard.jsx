import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar, Line } from "react-chartjs-2";
import {
  Activity,
  CalendarCheck,
  CheckCircle2,
  Scale,
  Target,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import Loader from "../components/Loader";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileSummary, setProfileSummary] = useState(null);
  const [workoutStats, setWorkoutStats] = useState(null);
  const [progressSeries, setProgressSeries] = useState([]);
  const [latestWeight, setLatestWeight] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [profileRes, workoutsRes, progressRes, historyRes] = await Promise.all([
          api.get("/users/profile"),
          api.get("/workouts?limit=10"),
          api.get("/progress?limit=30"),
          api.get("/workout-sessions?limit=5"),
        ]);

        setProfileSummary(profileRes.data.summary);
        setWorkoutStats(workoutsRes.data.stats);
        setProgressSeries(progressRes.data.chartSeries || []);
        setRecentSessions(historyRes.data.sessions || []);
        setLatestWeight(
          progressRes.data.latestWeight ?? profileRes.data.summary?.latestRecordedWeight ?? null
        );
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Loader message="Loading your fitness dashboard..." />;
  }

  const weeklyActivity = workoutStats?.weeklyActivity || [];
  const weeklyChartData = {
    labels: weeklyActivity.map((item) => item.day),
    datasets: [
      {
        label: "Completed Workouts",
        data: weeklyActivity.map((item) => item.count),
        backgroundColor: "#FF6B00",
        borderRadius: 6,
      },
    ],
  };

  const weightEntries = progressSeries.filter((entry) => entry.weight !== null).slice(-10);
  const weightChartData = {
    labels: weightEntries.map((entry) =>
      new Date(entry.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    ),
    datasets: [
      {
        label: "Weight (kg)",
        data: weightEntries.map((entry) => entry.weight),
        borderColor: "#FF6B00",
        backgroundColor: "rgba(255, 107, 0, 0.15)",
        tension: 0.35,
        fill: true,
        pointBackgroundColor: "#FFFFFF",
        pointBorderColor: "#FF6B00",
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: "#A3A3A3" },
      },
    },
    scales: {
      x: {
        ticks: { color: "#A3A3A3" },
        grid: { color: "rgba(255,255,255,0.05)" },
      },
      y: {
        beginAtZero: true,
        ticks: { color: "#A3A3A3", precision: 0 },
        grid: { color: "rgba(255,255,255,0.05)" },
      },
    },
  };

  const statCards = [
    {
      label: "Total Completed Workouts",
      value: workoutStats?.totalCompletedWorkouts ?? profileSummary?.totalCompletedWorkouts ?? 0,
      icon: CheckCircle2,
      sub: `${workoutStats?.totalPlans ?? 0} active plans`,
    },
    {
      label: "Current Fitness Goal",
      value: user?.fitnessGoal || "General Fitness",
      icon: Target,
      sub: `${user?.experienceLevel || "Beginner"} level`,
    },
    {
      label: "Latest Recorded Weight",
      value: latestWeight ? `${latestWeight} kg` : "Not logged",
      icon: Scale,
      sub: "Synced from Progress Tracker",
    },
    {
      label: "This Week's Workouts",
      value: workoutStats?.weeklyCompletedWorkouts ?? 0,
      icon: Activity,
      sub: "Last 7 days",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Welcome back, <span className="text-[#FF6B00]">{user?.name}</span>
          </h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Here is your live training overview and workout progress.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/workouts"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-sm font-semibold text-white transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Manage Workouts</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-[#171717] border border-neutral-800 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-[#A3A3A3]">
                  {card.label}
                </span>
                <div className="p-2 rounded-lg bg-[#FF6B00]/15 text-[#FF6B00]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white truncate">{card.value}</p>
              <p className="text-xs text-[#A3A3A3] mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-1">Weekly Workout Statistics</h2>
          <p className="text-xs text-[#A3A3A3] mb-5">
            Completed workout sessions over the past 7 days
          </p>
          <div className="h-64">
            <Bar data={weeklyChartData} options={chartOptions} />
          </div>
        </div>

        <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-white">Weight Progress Chart</h2>
            <Link to="/progress" className="text-xs text-[#FF6B00] hover:underline">
              Log Weight
            </Link>
          </div>
          <p className="text-xs text-[#A3A3A3] mb-5">
            Recent body weight entries from your Progress Tracker
          </p>
          <div className="h-64">
            {weightEntries.length > 0 ? (
              <Line
                data={weightChartData}
                options={{
                  ...chartOptions,
                  scales: {
                    ...chartOptions.scales,
                    y: {
                      ...chartOptions.scales.y,
                      beginAtZero: false,
                    },
                  },
                }}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center border border-dashed border-neutral-800 rounded-xl p-6">
                <p className="text-sm text-[#A3A3A3] mb-3">
                  No weight entries recorded yet.
                </p>
                <Link
                  to="/progress"
                  className="text-xs font-semibold px-4 py-2 rounded-lg bg-[#FF6B00] text-white"
                >
                  Add First Weight Log
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Workout History */}
      <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Workout History</h2>
            <p className="text-xs text-[#A3A3A3]">
              Your most recently completed training sessions
            </p>
          </div>
          <Link
            to="/workout-history"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B00] hover:underline"
          >
            View Workout History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentSessions.length > 0 ? (
          <div className="divide-y divide-neutral-800">
            {recentSessions.map((item) => (
              <div
                key={item._id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-[#A3A3A3]">
                      {Math.floor(item.durationSeconds / 60)} mins &bull;{" "}
                      {item.exercises.reduce(
                        (count, exercise) =>
                          count + exercise.sets.filter((set) => set.completed).length,
                        0
                      )}{" "}
                      sets completed
                    </p>
                  </div>
                </div>
                <span className="text-xs text-[#A3A3A3]">
                  Completed:{" "}
                  {new Date(item.endedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 border border-dashed border-neutral-800 rounded-xl">
            <p className="text-sm text-[#A3A3A3] mb-3">
              You haven&apos;t completed a tracked workout session yet.
            </p>
            <Link
              to="/workouts"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6B00] text-xs font-semibold text-white"
            >
              Create or Complete a Workout
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;

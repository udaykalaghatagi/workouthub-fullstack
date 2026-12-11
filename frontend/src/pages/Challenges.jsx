import { useEffect, useState } from "react";
import {
  Trophy,
  Award,
  CheckCircle2,
  Flame,
  AlertCircle,
  LogOut,
  PlusCircle,
} from "lucide-react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import Loader from "../components/Loader";

function Challenges() {
  const { user, refreshUser } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userStats, setUserStats] = useState({ points: 0, badges: [] });
  const [filterType, setFilterType] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const fetchChallengesData = async () => {
    setLoading(true);
    setError("");
    try {
      const [challengesRes, leaderboardRes] = await Promise.all([
        api.get("/challenges"),
        api.get("/challenges/leaderboard"),
      ]);
      setChallenges(challengesRes.data.challenges || []);
      setUserStats(
        challengesRes.data.userStats || {
          points: user?.points || 0,
          badges: user?.badges || [],
        }
      );
      setLeaderboard(leaderboardRes.data.leaderboard || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load challenges.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallengesData();
  }, []);

  const handleJoin = async (id) => {
    setError("");
    setFeedback("");
    try {
      const { data } = await api.post(`/challenges/${id}/join`);
      setFeedback(data.message);
      await fetchChallengesData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to join challenge.");
    }
  };

  const handleLeave = async (id) => {
    setError("");
    setFeedback("");
    try {
      const { data } = await api.delete(`/challenges/${id}/leave`);
      setFeedback(data.message);
      await fetchChallengesData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to leave challenge.");
    }
  };

  const handleComplete = async (id) => {
    setError("");
    setFeedback("");
    try {
      const { data } = await api.patch(`/challenges/${id}/complete`);
      setFeedback(data.message);
      await Promise.all([fetchChallengesData(), refreshUser()]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete challenge.");
    }
  };

  const visibleChallenges = challenges.filter((c) =>
    filterType === "All" ? true : c.type === filterType
  );

  if (loading) {
    return <Loader message="Loading fitness challenges..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Fitness Challenges</h1>
          <p className="text-sm text-[#A3A3A3] mt-1">
            Join daily and weekly challenges, unlock badges, and climb the leaderboard.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 flex items-center gap-3">
          <Trophy className="w-5 h-5 text-[#FF6B00]" />
          <div>
            <p className="text-xs text-[#A3A3A3]">Your Points</p>
            <p className="text-lg font-bold text-white">{userStats.points} pts</p>
          </div>
        </div>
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

      {/* Achievement Badges */}
      <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
          <Award className="w-5 h-5 text-[#FF6B00]" />
          <span>Achievement Badges</span>
        </h2>

        {userStats.badges?.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {userStats.badges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF6B00]/15 border border-[#FF6B00]/40 text-sm font-semibold text-[#FF6B00]"
              >
                <Award className="w-4 h-4" />
                {badge}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#A3A3A3]">
            Complete any challenge below to earn your first achievement badge.
          </p>
        )}
      </div>

      {/* Challenges List */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          {["All", "Daily", "Weekly"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filterType === type
                  ? "bg-[#FF6B00] text-white"
                  : "bg-[#171717] text-[#A3A3A3] border border-neutral-800 hover:text-white"
              }`}
            >
              {type} Challenges
            </button>
          ))}
        </div>

        {visibleChallenges.length === 0 ? (
          <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-8 text-center">
            <p className="text-sm text-[#A3A3A3]">
              No challenges available yet. Run the backend seed script (`npm run seed`) to
              populate daily and weekly challenges.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleChallenges.map((challenge) => (
              <div
                key={challenge._id}
                className="bg-[#171717] border border-neutral-800 rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        challenge.type === "Daily"
                          ? "bg-[#FF6B00]/15 text-[#FF6B00]"
                          : "bg-blue-500/15 text-blue-400"
                      }`}
                    >
                      {challenge.type}
                    </span>
                    <span className="text-xs font-semibold text-white flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-[#FF6B00]" />
                      +{challenge.points} pts
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{challenge.title}</h3>
                  <p className="text-sm text-[#A3A3A3] mt-2">{challenge.description}</p>
                  <p className="text-xs text-[#A3A3A3] mt-3">
                    Target: <span className="text-white">{challenge.targetSummary}</span>
                  </p>
                  <p className="text-xs text-[#A3A3A3] mt-1">
                    Badge: <span className="text-[#FF6B00]">{challenge.badgeName}</span>
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-800">
                  {challenge.completed ? (
                    <div className="w-full py-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed</span>
                    </div>
                  ) : challenge.joined ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleComplete(challenge._id)}
                        className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors"
                      >
                        Mark Complete
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLeave(challenge._id)}
                        className="px-3 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 hover:border-red-500 text-xs font-medium text-red-400 flex items-center gap-1"
                        title="Leave Challenge"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Leave</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleJoin(challenge._id)}
                      className="w-full py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-xs font-semibold text-white flex items-center justify-center gap-2 transition-colors"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Join Challenge</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Leaderboard */}
      <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#FF6B00]" />
          <span>Community Leaderboard</span>
        </h2>

        {leaderboard.length === 0 ? (
          <p className="text-sm text-[#A3A3A3]">No leaderboard rankings yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-800 text-xs uppercase text-[#A3A3A3]">
                  <th className="py-3 pr-4">Rank</th>
                  <th className="py-3 pr-4">Athlete</th>
                  <th className="py-3 pr-4">Level</th>
                  <th className="py-3 pr-4">Badges</th>
                  <th className="py-3 text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800">
                {leaderboard.map((entry) => (
                  <tr
                    key={entry._id}
                    className={entry.isCurrentUser ? "bg-[#FF6B00]/10" : ""}
                  >
                    <td className="py-3.5 pr-4 font-bold text-[#FF6B00]">#{entry.rank}</td>
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        {entry.profilePicture ? (
                          <img
                            src={entry.profilePicture}
                            alt={entry.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#0B0B0B] border border-neutral-700 flex items-center justify-center text-xs font-bold text-white">
                            {entry.name?.charAt(0)?.toUpperCase()}
                          </div>
                        )}
                        <span className="font-semibold text-white">
                          {entry.name} {entry.isCurrentUser && "(You)"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-[#A3A3A3]">{entry.experienceLevel}</td>
                    <td className="py-3.5 pr-4 text-[#A3A3A3]">{entry.badgesCount}</td>
                    <td className="py-3.5 text-right font-bold text-white">
                      {entry.points} pts
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Challenges;

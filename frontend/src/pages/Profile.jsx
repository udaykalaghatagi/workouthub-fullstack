import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Save, Upload, User } from "lucide-react";
import api from "../services/api";
import useAuth from "../hooks/useAuth";
import Loader from "../components/Loader";

const FITNESS_GOALS = [
  "Weight Loss",
  "Muscle Gain",
  "Strength",
  "Endurance",
  "General Fitness",
];

const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];

function Profile() {
  const { updateUserState } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [summary, setSummary] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    fitnessGoal: "General Fitness",
    height: "",
    weight: "",
    experienceLevel: "Beginner",
    profilePicture: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/users/profile");
        const u = data.user;
        setFormData({
          name: u.name || "",
          email: u.email || "",
          fitnessGoal: u.fitnessGoal || "General Fitness",
          height: u.height ?? "",
          weight: u.weight ?? "",
          experienceLevel: u.experienceLevel || "Beginner",
          profilePicture: u.profilePicture || "",
        });
        setSummary(data.summary || null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      setError("Profile picture file must be smaller than 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profilePicture: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");
    setSaving(true);

    try {
      const { data } = await api.put("/users/profile", {
        name: formData.name,
        fitnessGoal: formData.fitnessGoal,
        height: formData.height,
        weight: formData.weight,
        experienceLevel: formData.experienceLevel,
        profilePicture: formData.profilePicture,
      });

      updateUserState(data.user);
      setFeedback("Profile updated and saved in MongoDB!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading your profile..." />;
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">User Profile</h1>
        <p className="text-sm text-[#A3A3A3] mt-1">
          Manage your fitness goals, body metrics, experience level, and avatar.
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="bg-[#171717] border border-neutral-800 rounded-2xl p-6 flex flex-col items-center text-center">
          {formData.profilePicture ? (
            <img
              src={formData.profilePicture}
              alt={formData.name}
              className="w-24 h-24 rounded-full object-cover border-2 border-[#FF6B00] mb-4"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] flex items-center justify-center mb-4">
              <User className="w-10 h-10" />
            </div>
          )}

          <h2 className="text-xl font-bold text-white">{formData.name}</h2>
          <p className="text-xs text-[#A3A3A3] mt-1">{formData.email}</p>

          <span className="mt-3 px-3 py-1 rounded-full bg-[#FF6B00]/15 text-[#FF6B00] text-xs font-semibold">
            {formData.experienceLevel}
          </span>

          <div className="w-full mt-6 pt-5 border-t border-neutral-800 grid grid-cols-2 gap-3 text-left">
            <div className="p-3 rounded-xl bg-[#0B0B0B]">
              <p className="text-xs text-[#A3A3A3]">Workout Plans</p>
              <p className="text-lg font-bold text-white">
                {summary?.totalWorkoutPlans ?? 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#0B0B0B]">
              <p className="text-xs text-[#A3A3A3]">Completed</p>
              <p className="text-lg font-bold text-white">
                {summary?.totalCompletedWorkouts ?? 0}
              </p>
            </div>
          </div>
        </div>

        {/* Edit Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-[#171717] border border-neutral-800 rounded-2xl p-6 space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={formData.email}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B]/60 border border-neutral-800 text-sm text-[#A3A3A3] cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
                Fitness Goal
              </label>
              <select
                value={formData.fitnessGoal}
                onChange={(e) =>
                  setFormData({ ...formData, fitnessGoal: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              >
                {FITNESS_GOALS.map((goal) => (
                  <option key={goal} value={goal}>
                    {goal}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
                Experience Level
              </label>
              <select
                value={formData.experienceLevel}
                onChange={(e) =>
                  setFormData({ ...formData, experienceLevel: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              >
                {EXPERIENCE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
                Height (cm)
              </label>
              <input
                type="number"
                min={50}
                max={300}
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                placeholder="e.g., 178"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#A3A3A3] mb-1.5">
                Current Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={20}
                max={500}
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                placeholder="e.g., 75"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#A3A3A3]">
              Profile Picture (Paste URL or Upload Image)
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={formData.profilePicture}
                onChange={(e) =>
                  setFormData({ ...formData, profilePicture: e.target.value })
                }
                placeholder="https://example.com/avatar.jpg"
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-sm text-white focus:outline-none focus:border-[#FF6B00]"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 hover:border-[#FF6B00] text-xs font-semibold text-white cursor-pointer">
                <Upload className="w-4 h-4 text-[#FF6B00]" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] disabled:opacity-60 text-sm font-semibold text-white transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Profile Changes"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;

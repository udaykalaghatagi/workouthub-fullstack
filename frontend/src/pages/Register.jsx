import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { AlertCircle, Dumbbell, Eye, EyeOff, UserPlus } from "lucide-react";
import useAuth from "../hooks/useAuth";
import Navbar from "../components/Navbar";

const fitnessGoals = [
  "Weight Loss",
  "Muscle Gain",
  "Strength",
  "Endurance",
  "General Fitness",
];

function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    fitnessGoal: "Muscle Gain",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        fitnessGoal: formData.fitnessGoal,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (!err.response) {
        setError("Cannot reach the configured backend API. Check the server and VITE_API_URL.");
      } else {
        setError(
          err.response?.data?.message || "Registration failed. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col">
      <Navbar />

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-[#171717] border border-neutral-800 rounded-2xl p-8 shadow-xl">
          <div className="text-center mb-8">
            <div className="inline-flex p-3 rounded-xl bg-[#FF6B00]/15 text-[#FF6B00] mb-3">
              <Dumbbell className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-white">Create Your Account</h1>
            <p className="text-sm text-[#A3A3A3] mt-1">
              Join Workout Hub and start tracking real progress
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Jordan Taylor"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="jordan@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 pr-11 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                Fitness Goal
              </label>
              <select
                value={formData.fitnessGoal}
                onChange={(e) =>
                  setFormData({ ...formData, fitnessGoal: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#0B0B0B] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
              >
                {fitnessGoals.map((goal) => (
                  <option key={goal} value={goal}>
                    {goal}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] disabled:opacity-60 font-semibold text-white transition-colors mt-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{submitting ? "Creating Account..." : "Create Account"}</span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#A3A3A3]">
            Already have an account?{" "}
            <Link to="/login" className="text-[#FF6B00] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;

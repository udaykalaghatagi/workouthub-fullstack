import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Flame,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  Send,
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useAuth from "../hooks/useAuth";

const popularWorkouts = [
  {
    title: "Push Power & Chest Sculpt",
    duration: "50 mins",
    level: "Intermediate",
    focus: "Chest, Shoulders & Triceps",
    image:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80",
    exercises: ["Barbell Bench Press", "Incline Dumbbell Press", "Lateral Raises"],
  },
  {
    title: "Back Thickness & Pull Strength",
    duration: "55 mins",
    level: "Intermediate",
    focus: "Lats, Rhomboids & Biceps",
    image:
      "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=900&q=80",
    exercises: ["Pull-Ups", "Bent-Over Barbell Row", "Dumbbell Bicep Curls"],
  },
  {
    title: "Lower Body Athletic Foundation",
    duration: "60 mins",
    level: "All Levels",
    focus: "Quads, Hamstrings & Core",
    image:
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=900&q=80",
    exercises: ["Barbell Back Squat", "Romanian Deadlift", "Plank Hold"],
  },
];

const fitnessPrograms = [
  {
    title: "Strength & Power",
    description:
      "Build raw compound lifting strength with structured weekly splits and progressive overload tracking.",
    icon: Dumbbell,
  },
  {
    title: "Fat Loss Conditioning",
    description:
      "Stay consistent with scheduled training days, weight logs, and weekly activity milestones.",
    icon: Flame,
  },
  {
    title: "Muscle Hypertrophy",
    description:
      "Target every muscle group with curated form guides, custom sets/reps, and body measurement logs.",
    icon: Target,
  },
  {
    title: "Challenge & Community",
    description:
      "Join daily and weekly fitness challenges, unlock achievement badges, and climb the leaderboard.",
    icon: Trophy,
  },
];

function Home() {
  const { isAuthenticated } = useAuth();
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    setContactSubmitted(true);
    setContactForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-neutral-800">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80"
              alt="Athletes training in a modern gym"
              className="w-full h-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/85 to-transparent" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/30 text-[#FF6B00] text-xs font-semibold uppercase tracking-wider mb-6">
                Smart Fitness &amp; Workout Management
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Train With Structure.{" "}
                <span className="text-[#FF6B00]">Track Every Rep.</span>
              </h1>
              <p className="mt-6 text-lg text-[#A3A3A3] leading-relaxed">
                Workout Hub puts you in full control of your training. Build custom weekly
                workout plans, explore our muscle-group exercise library, log body progress
                charts, and compete in daily and weekly challenges.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={isAuthenticated ? "/dashboard" : "/register"}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-white font-semibold transition-colors"
                >
                  <span>{isAuthenticated ? "Open Dashboard" : "Start Training Free"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/exercises"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#171717] hover:bg-neutral-800 border border-neutral-700 text-white font-semibold transition-colors"
                >
                  <span>Browse Exercises</span>
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-6 pt-8 border-t border-neutral-800/80 max-w-lg">
                <div>
                  <p className="text-2xl font-bold text-white">7</p>
                  <p className="text-xs text-[#A3A3A3]">Muscle Categories</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">100%</p>
                  <p className="text-xs text-[#A3A3A3]">Custom Plans</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#FF6B00]">Live</p>
                  <p className="text-xs text-[#A3A3A3]">Progress Charts</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Workouts Section */}
        <section id="workouts" className="py-20 bg-[#0B0B0B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6B00] mb-2">
                  Training Inspiration
                </p>
                <h2 className="text-3xl font-bold text-white">Popular Workouts</h2>
              </div>
              <Link
                to={isAuthenticated ? "/workouts" : "/register"}
                className="text-sm font-semibold text-[#FF6B00] hover:underline inline-flex items-center gap-1"
              >
                Build your own plan <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {popularWorkouts.map((workout) => (
                <div
                  key={workout.title}
                  className="bg-[#171717] border border-neutral-800 rounded-2xl overflow-hidden hover:border-[#FF6B00]/60 transition-colors flex flex-col"
                >
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={workout.image}
                      alt={workout.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#0B0B0B]/85 text-xs font-medium text-[#FF6B00]">
                      {workout.duration}
                    </span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs uppercase tracking-wider text-[#A3A3A3] mb-1">
                      {workout.level} &bull; {workout.focus}
                    </p>
                    <h3 className="text-xl font-bold text-white mb-4">{workout.title}</h3>
                    <ul className="space-y-2 text-sm text-[#A3A3A3] mb-6 flex-1">
                      {workout.exercises.map((ex) => (
                        <li key={ex} className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0" />
                          <span>{ex}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={isAuthenticated ? "/workouts" : "/register"}
                      className="w-full text-center py-2.5 rounded-xl bg-[#0B0B0B] hover:bg-[#FF6B00] border border-neutral-700 hover:border-[#FF6B00] text-sm font-semibold text-white transition-colors"
                    >
                      Plan This Split
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Fitness Programs Section */}
        <section id="programs" className="py-20 bg-[#171717] border-y border-neutral-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6B00] mb-2">
                Built For Every Goal
              </p>
              <h2 className="text-3xl font-bold text-white">Fitness Programs &amp; Tools</h2>
              <p className="mt-3 text-[#A3A3A3]">
                Everything you need to organize training schedules, monitor measurements, and
                stay accountable every single week.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {fitnessPrograms.map((prog) => {
                const Icon = prog.icon;
                return (
                  <div
                    key={prog.title}
                    className="bg-[#0B0B0B] border border-neutral-800 rounded-2xl p-6 hover:border-[#FF6B00]/50 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#FF6B00]/15 text-[#FF6B00] flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{prog.title}</h3>
                    <p className="text-sm text-[#A3A3A3] leading-relaxed">
                      {prog.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="py-20 bg-[#0B0B0B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="rounded-2xl overflow-hidden border border-neutral-800">
                <img
                  src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80"
                  alt="Gym barbell setup"
                  className="w-full h-80 sm:h-96 object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6B00] mb-2">
                  About Workout Hub
                </p>
                <h2 className="text-3xl font-bold text-white mb-5">
                  Real Training Discipline, Backed by Your Own Data
                </h2>
                <p className="text-[#A3A3A3] leading-relaxed mb-6">
                  Workout Hub was designed for lifters, runners, and everyday athletes who
                  want a distraction-free workspace to organize their routines. You decide
                  your exercises, sets, reps, and weekly schedule — and we securely store
                  every workout completion and body progress check-in in MongoDB.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#A3A3A3]">
                      <strong className="text-white">Private &amp; Secure:</strong> JWT
                      authentication and encrypted passwords protect your personal fitness
                      history.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#A3A3A3]">
                      <strong className="text-white">Visual Progress:</strong> Interactive
                      weekly and monthly charts reveal real consistency over time.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-20 bg-[#171717] border-t border-neutral-800">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6B00] mb-2">
                Get In Touch
              </p>
              <h2 className="text-3xl font-bold text-white">Contact Us</h2>
              <p className="mt-2 text-sm text-[#A3A3A3]">
                Questions about membership, training tools, or feedback? Send us a message.
              </p>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="bg-[#0B0B0B] border border-neutral-800 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              {contactSubmitted && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Thank you for reaching out! Our team will respond shortly.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, name: e.target.value })
                    }
                    placeholder="Alex Morgan"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, email: e.target.value })
                    }
                    placeholder="alex@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#A3A3A3] mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm({ ...contactForm, message: e.target.value })
                  }
                  placeholder="How can we help you reach your fitness goals?"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#171717] border border-neutral-800 text-white focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#e55f00] text-white font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;

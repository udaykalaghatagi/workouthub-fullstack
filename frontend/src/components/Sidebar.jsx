import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Dumbbell,
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  TrendingUp,
  Trophy,
  User,
  LogOut,
  Home,
  X,
  Activity,
  History,
} from "lucide-react";
import useAuth from "../hooks/useAuth";

const menuItems = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Exercise Library", to: "/exercises", icon: BookOpen },
  { label: "Workout Planner", to: "/workouts", icon: CalendarCheck },
  { label: "Live Workout", to: "/workout-session", icon: Activity },
  { label: "Workout History", to: "/workout-history", icon: History },
  { label: "Progress Tracker", to: "/progress", icon: TrendingUp },
  { label: "Challenges", to: "/challenges", icon: Trophy },
  { label: "Profile", to: "/profile", icon: User },
];

function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-[#171717] border-r border-neutral-800 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-neutral-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-[#FF6B00] text-white">
              <Dumbbell className="w-5 h-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              WORKOUT <span className="text-[#FF6B00]">HUB</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-[#A3A3A3] hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Badge */}
        <div className="px-5 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            {user?.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover border border-[#FF6B00]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] font-bold flex items-center justify-center">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.name || "Athlete"}
              </p>
              <p className="text-xs text-[#A3A3A3] truncate">
                {user?.fitnessGoal || "General Fitness"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#FF6B00] text-white shadow-sm"
                      : "text-[#A3A3A3] hover:text-white hover:bg-[#0B0B0B]"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-neutral-800 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#A3A3A3] hover:text-white hover:bg-[#0B0B0B] transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Home Page</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;

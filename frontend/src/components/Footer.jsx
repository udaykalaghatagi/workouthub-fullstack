import { Link } from "react-router-dom";
import { Dumbbell, Mail, MapPin, Phone } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#0B0B0B] border-t border-neutral-800 text-[#A3A3A3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand Summary */}
          <div>
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="p-2 rounded-lg bg-[#FF6B00] text-white">
                <Dumbbell className="w-5 h-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                WORKOUT <span className="text-[#FF6B00]">HUB</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              Your smart fitness and workout management platform. Plan custom routines,
              master exercise technique, track body progress, and crush weekly challenges.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/exercises" className="hover:text-[#FF6B00] transition-colors">
                  Exercise Library
                </Link>
              </li>
              <li>
                <Link to="/workouts" className="hover:text-[#FF6B00] transition-colors">
                  Workout Planner
                </Link>
              </li>
              <li>
                <Link to="/progress" className="hover:text-[#FF6B00] transition-colors">
                  Progress Tracker
                </Link>
              </li>
              <li>
                <Link to="/challenges" className="hover:text-[#FF6B00] transition-colors">
                  Fitness Challenges
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FF6B00]" />
                <span>support@workouthub.fit</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FF6B00]" />
                <span>+1 (555) 234-8900</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6B00]" />
                <span>420 Iron Avenue, Fitness District</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>&copy; {new Date().getFullYear()} Workout Hub. All rights reserved.</p>
          <p>Built with MERN Stack &amp; MongoDB Atlas</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

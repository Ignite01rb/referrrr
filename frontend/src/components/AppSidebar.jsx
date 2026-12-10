// src/components/AppSidebar.jsx
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  LayoutTemplate,
  Settings,
  ListChecks,
  Target,
  MessageSquare,
  Sparkles,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import Logo from "./Logo";

export default function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => {
      setIsOpen((prev) => !prev);
    };
    window.addEventListener("toggle-sidebar", handleToggle);
    return () => window.removeEventListener("toggle-sidebar", handleToggle);
  }, []);

  // Auto-close sidebar on window resize if larger than lg breakpoint
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Get initials from email or user metadata
  const displayName = user?.user_metadata?.full_name || user?.email || "User";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";
  const shortName = displayName.includes(" ")
    ? displayName
    : displayName.split("@")[0];

  const links = [
    { name: "Dashboard",    icon: <LayoutDashboard size={18} />, path: "/dashboard" },
    { name: "AI Generator", icon: <Sparkles size={18} />,        path: "/generate" },
    { name: "Checklist",    icon: <ListChecks size={18} />,      path: "/checklist" },
    { name: "Templates",    icon: <LayoutTemplate size={18} />,  path: "/templates" },
    { name: "Scorer",       icon: <MessageSquare size={18} />,   path: "/scorer" },
    { name: "Goals",        icon: <Target size={18} />,          path: "/goals" },
  ];

  const handleSignOut = async () => {
    setIsOpen(false);
    await signOut();
    navigate("/login");
  };

  return (
    <>
      {/* BACKDROP OVERLAY FOR MOBILE */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-45 lg:hidden animate-fade-in"
        />
      )}

      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#030712]/95 border-r border-white/5 p-6 flex flex-col justify-between select-none transition-transform duration-300 lg:relative lg:flex lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        
        {/* BACKGROUND DECORATIVE GLOW */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none -z-10" />
        
        <div>
          {/* LOGO */}
          <div className="flex items-center justify-between mb-10">
            <div 
              onClick={() => { setIsOpen(false); navigate("/dashboard"); }}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <Logo size={32} className="group-hover:scale-105 transition-all duration-300" />
              <span className="text-xl font-bold tracking-tight text-white group-hover:text-purple-400 transition-colors">
                Referrr
              </span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="lg:hidden w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          {/* LINKS */}
          <nav className="space-y-2.5">
            {links.map((link, i) => {
              const active = location.pathname === link.path;
              return (
                <button
                  key={i}
                  onClick={() => { setIsOpen(false); navigate(link.path); }}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all text-sm font-medium relative group ${
                  active
                    ? "text-white"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {/* Framer Motion Active Indicator Pill */}
                {active && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-indigo-600/10 border-l-2 border-purple-500 rounded-xl -z-10 shadow-inner"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                
                <span className={`transition-transform duration-200 group-hover:scale-110 ${active ? "text-purple-400" : "text-gray-400 group-hover:text-white"}`}>
                  {link.icon}
                </span>
                
                <span>{link.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* PROFILE + SIGN OUT CARD */}
      <div className="border-t border-white/5 pt-5 mt-6 flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group" onClick={() => { setIsOpen(false); navigate("/profile"); }}>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-sm font-semibold text-white shadow-md shadow-indigo-500/10 shrink-0">
            {initials}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-semibold text-white truncate group-hover:text-purple-400 transition-colors">{shortName}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>

        <div className="flex items-center justify-between px-2">
          <button
            onClick={() => { setIsOpen(false); navigate("/profile"); }}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-white transition-colors"
          >
            <Settings size={14} />
            <span>Settings</span>
          </button>
          
          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-red-400 transition-colors"
            title="Sign out"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  </>
  );
}
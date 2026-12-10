// src/components/Navbar.jsx
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Moon, Sun, Search, LogOut, User, Settings, Menu } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Navbar({ onSearch, title = "Dashboard" }) {
  const [query, setQuery] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [dark, setDark] = useState(() => {
    return document.documentElement.classList.contains("dark");
  });

  const profileRef = useRef();
  const notifRef = useRef();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  const handleSearch = (e) => {
    const val = e.target.value;
    setQuery(val);
    onSearch && onSearch(val);
  };

  const clearSearch = () => {
    setQuery("");
    onSearch && onSearch("");
  };

  const toggleTheme = () => {
    const isDark = !dark;
    setDark(isDark);
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        document.getElementById("searchInput")?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const displayName = user?.user_metadata?.full_name || user?.email || "User";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <header className="sticky top-0 z-30 bg-[#030712]/75 backdrop-blur-xl border-b border-white/5 px-8 py-4 flex justify-between items-center select-none">
      
      {/* PAGE TITLE */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => window.dispatchEvent(new CustomEvent("toggle-sidebar"))}
          className="lg:hidden w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
        >
          <Menu size={18} />
        </button>
        <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
      </div>

      {/* SEARCH CARD */}
      {onSearch && (
        <div className="flex items-center bg-black/40 border border-white/5 hover:border-white/10 px-3.5 py-2 rounded-xl w-80 transition-all group focus-within:border-purple-500/50 focus-within:ring-2 focus-within:ring-purple-500/20">
          <Search size={16} className="text-gray-500 group-focus-within:text-purple-400 transition-colors mr-2.5" />
          <input
            id="searchInput"
            type="text"
            value={query}
            placeholder="Quick search... (Ctrl+K)"
            onChange={handleSearch}
            className="bg-transparent outline-none flex-1 text-sm text-white placeholder:text-gray-600 font-medium"
          />
          {query && (
            <button onClick={clearSearch} className="text-gray-500 hover:text-white transition-colors text-xs pl-2">
              ✕
            </button>
          )}
        </div>
      )}

      {/* RIGHT ACCENTS */}
      <div className="flex items-center gap-4.5">
        
        {/* NOTIFICATIONS */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setShowNotif(!showNotif)}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all relative"
          >
            <Bell size={18} />
            <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
          </button>

          <AnimatePresence>
            {showNotif && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute right-0 mt-3 w-64 bg-[#090d16] border border-white/10 rounded-2xl shadow-xl p-4 z-50 space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Notifications</span>
                  <span className="text-[10px] text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full font-bold">New</span>
                </div>
                <div className="space-y-2">
                  <div className="p-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                    <p className="text-xs font-semibold text-white">Resume extraction complete!</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">Your skills and profile have been successfully analyzed.</p>
                  </div>
                  <div className="p-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
                    <p className="text-xs font-semibold text-white">Welcome to Referrr 🚀</p>
                    <p className="text-[10px] text-gray-500 mt-0.5">Let's start landing your dream referral connections.</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* THEME TOGGLE */}
        <button 
          onClick={toggleTheme}
          className="w-10 h-10 ml-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
        >
          {dark ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* USER PROFILE */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="w-10 h-10 ml-4 rounded-xl bg-gradient-to-tr from-purple-500 to-indigo-600 p-[1px] shadow-lg shrink-0 overflow-hidden hover:scale-105 transition-all"
          >
            <div className="w-full h-full bg-[#030712] rounded-[11px] flex items-center justify-center text-xs font-bold text-purple-400">
              {initials}
            </div>
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute right-0 mt-3 w-48 bg-[#090d16] border border-white/10 rounded-2xl shadow-xl overflow-hidden z-50 py-1.5"
              >
                <div className="px-4 py-2 border-b border-white/5 mb-1.5">
                  <p className="text-xs font-bold text-white truncate">{displayName}</p>
                  <p className="text-[10px] text-gray-500 truncate mt-0.5">{user?.email}</p>
                </div>
                
                <button
                  onClick={() => { setShowProfile(false); navigate("/profile"); }}
                  className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                >
                  <User size={14} />
                  <span>My Profile</span>
                </button>

                <button
                  onClick={() => { setShowProfile(false); navigate("/profile"); }}
                  className="w-full text-left px-4 py-2 hover:bg-white/5 text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-2"
                >
                  <Settings size={14} />
                  <span>Settings</span>
                </button>

                <div className="h-px bg-white/5 my-1.5" />

                <button
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-500/10 text-sm transition-colors flex items-center gap-2"
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
}
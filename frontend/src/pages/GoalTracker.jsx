// src/pages/GoalTracker.jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  Target,
  Plus,
  TrendingUp,
  Award,
  Calendar,
  CheckCircle2,
  Sparkles,
  Zap
} from "lucide-react";

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function formatDate(d) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function GoalTracker() {
  const [goals, setGoals] = useLocalStorage("weeklyGoal", { target: 5, log: [] });
  const [newTarget, setNewTarget] = useState(goals.target);
  const [newEntry, setNewEntry] = useState({ company: "", type: "Referral Request" });
  const [celebrate, setCelebrate] = useState(false);

  const weekStart = getWeekStart();
  const thisWeekLog = (goals.log || []).filter(e => new Date(e.date) >= weekStart);
  const progress = Math.min(thisWeekLog.length, goals.target);
  const pct = goals.target ? Math.round((progress / goals.target) * 100) : 0;

  // Trigger celebration on target completion
  useEffect(() => {
    if (pct >= 100 && thisWeekLog.length === goals.target) {
      setCelebrate(true);
      const timer = setTimeout(() => setCelebrate(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [pct, thisWeekLog.length, goals.target]);

  const addEntry = () => {
    if (!newEntry.company.trim()) return;
    const entry = {
      id: Date.now(),
      company: newEntry.company.trim(),
      type: newEntry.type,
      date: new Date().toISOString(),
    };
    
    // Automatically add to referral tracker localstorage if not existing
    try {
      const storedRefs = JSON.parse(localStorage.getItem("referrals") || "[]");
      const mappedStatus = 
        newEntry.type === "Referral Request" ? "Sent" :
        newEntry.type === "Follow Up" ? "Pending" :
        newEntry.type === "Applied Directly" ? "Sent" : "Sent";
      
      const newRef = {
        id: entry.id,
        company: entry.company,
        contact: "Self-logged",
        role: "Outreach Target",
        date: new Date().toISOString().split("T")[0],
        status: mappedStatus,
        notes: `Logged via Weekly Goal Tracker: ${newEntry.type}`
      };
      localStorage.setItem("referrals", JSON.stringify([...storedRefs, newRef]));
    } catch (e) {
      console.error(e);
    }

    setGoals({ ...goals, log: [entry, ...(goals.log || [])] });
    setNewEntry({ company: "", type: "Referral Request" });
  };

  const updateTarget = () => {
    const val = Number(newTarget);
    if (val > 0) {
      setGoals({ ...goals, target: val });
    }
  };

  // SVG Gauge calculations
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(pct, 100) / 100) * circumference;

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar title="Weekly Outreach Accountability 🎯" />

        <main className="p-8 max-w-5xl w-full mx-auto space-y-8 pb-16 relative">
          
          {/* Confetti Celebration Overlay */}
          <AnimatePresence>
            {celebrate && (
              <div className="absolute inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
                {[...Array(24)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      opacity: 1, 
                      scale: 0.5,
                      x: 0, 
                      y: 0 
                    }}
                    animate={{ 
                      opacity: 0,
                      scale: [0.5, 1.2, 0.4],
                      x: (Math.random() - 0.5) * 500,
                      y: (Math.random() - 0.5) * 500 - 100
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.5, ease: "easeOut" }}
                    className="absolute w-3.5 h-3.5 rounded-full"
                    style={{ 
                      background: ["#a855f7", "#6366f1", "#10b981", "#fbbf24", "#ec4899"][i % 5],
                      boxShadow: "0 0 12px currentColor"
                    }}
                  />
                ))}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="bg-[#090d16] border border-purple-500/20 p-6 rounded-3xl text-center space-y-2 shadow-2xl relative z-10"
                >
                  <Award className="w-12 h-12 text-yellow-400 mx-auto animate-bounce" />
                  <h3 className="font-extrabold text-white text-base">Weekly Goal Smashed! 🎉</h3>
                  <p className="text-[10px] text-gray-500 max-w-[200px]">Incredible momentum. You've hit your application targets.</p>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* Page Intro Headers */}
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-400" />
              Outreach Progress Tracker
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Stay consistent, build career momentum, and track target frequency logs</p>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-start">
            {/* Left: Progress Gauge Circle */}
            <div className="md:col-span-5 space-y-6">
              <div className="glass-panel border-white/5 rounded-3xl p-6 relative overflow-hidden flex flex-col items-center text-center">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />

                <div className="flex justify-between w-full items-center mb-6">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-purple-400 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> Core Target
                  </span>
                  
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <span>Goal:</span>
                    <input
                      type="number"
                      value={newTarget}
                      onChange={e => setNewTarget(e.target.value)}
                      onBlur={updateTarget}
                      className="w-10 bg-black/40 border border-white/10 rounded-lg py-0.5 text-center text-xs font-bold text-white outline-none focus:ring-1 focus:ring-purple-500"
                    />
                    <span>/ wk</span>
                  </div>
                </div>

                {/* Arc Progress circular gauge */}
                <div className="relative w-36 h-36 mb-6">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r={radius}
                      className="stroke-white/5"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <motion.circle
                      cx="72"
                      cy="72"
                      r={radius}
                      className="stroke-purple-500 transition-all duration-1000 ease-out"
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                      style={{ filter: "drop-shadow(0 0 4px rgba(168, 85, 247, 0.3))" }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center space-y-0.5">
                    <span className="text-2xl font-black text-white">{pct}%</span>
                    <span className="text-[9px] uppercase font-bold text-gray-500 tracking-wider">Completed</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white">
                    {progress} of {goals.target} Finished
                  </h4>
                  <p className="text-[11px] text-gray-500 font-medium">
                    {pct >= 100 
                      ? "Weekly targets achieved! Keep up the cadence!" 
                      : `${goals.target - progress} more outreaches to fulfill targets this week.`}
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Log Form and History */}
            <div className="md:col-span-7 space-y-6">
              
              {/* Form log quick entry */}
              <div className="glass-panel border-white/5 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Log outreach event</h4>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    value={newEntry.company}
                    onChange={e => setNewEntry({ ...newEntry, company: e.target.value })}
                    onKeyDown={e => e.key === "Enter" && addEntry()}
                    placeholder="Company name (e.g. Google)"
                    className="flex-1 bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 font-medium"
                  />
                  <select
                    value={newEntry.type}
                    onChange={e => setNewEntry({ ...newEntry, type: e.target.value })}
                    className="bg-black/40 border border-white/5 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-purple-500 text-gray-300 font-bold"
                  >
                    <option>Referral Request</option>
                    <option>Cold Outreach</option>
                    <option>Follow Up</option>
                    <option>Applied Directly</option>
                  </select>
                  <button
                    onClick={addEntry}
                    disabled={!newEntry.company.trim()}
                    className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed p-2.5 rounded-xl text-white transition flex items-center justify-center cursor-pointer shadow-lg shadow-purple-600/15"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* History scroll list */}
              <div className="glass-panel border-white/5 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Chronological history</h4>
                
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1.5 scrollbar-thin">
                  {(goals.log || []).map((entry) => {
                    const isThisWeek = new Date(entry.date) >= weekStart;
                    return (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0 hover:bg-white/[0.01] px-2 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className={`w-4 h-4 ${isThisWeek ? "text-purple-400 animate-pulse" : "text-gray-600"}`} />
                          <div>
                            <span className="text-xs font-bold text-gray-300">{entry.company}</span>
                            <span className="text-[9px] uppercase tracking-wider font-extrabold text-gray-500 bg-white/5 px-2 py-0.5 rounded ml-2">
                              {entry.type}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-gray-500 font-semibold flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-600" />
                          {formatDate(entry.date)}
                        </span>
                      </div>
                    );
                  })}
                  {(!goals.log || goals.log.length === 0) && (
                    <p className="text-xs text-gray-500 text-center py-8 italic">No entries logged in database yet.</p>
                  )}
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
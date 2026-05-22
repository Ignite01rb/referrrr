// src/pages/Dashboard.jsx
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Search,
  FileText,
  Target,
  MessageSquare,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Briefcase
} from "lucide-react";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useAuth } from "../hooks/useAuth";

export default function Dashboard() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("");
  const { user } = useAuth();
  const [referrals] = useLocalStorage("referrals", []);
  const [goals] = useLocalStorage("weeklyGoal", { target: 5, log: [] });

  const firstName = (user?.user_metadata?.full_name || user?.email || "there")
    .split(" ")[0]
    .split("@")[0];

  // Stats calculations
  const repliedCount = referrals.filter(r => r.status === "Replied").length;
  const referralCount = referrals.filter(r => r.status === "Got Referral").length;
  
  const thisWeekLog = goals.log?.filter(e => {
    const d = new Date(e.date);
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const weekStart = new Date(now.setDate(diff));
    weekStart.setHours(0, 0, 0, 0);
    return d >= weekStart;
  }).length || 0;

  // Rate formulas
  const replyRatePct = referrals.length ? Math.round((repliedCount / referrals.length) * 100) : 0;
  const goalTarget = goals.target || 5;
  const goalCompletionPct = Math.round((Math.min(thisWeekLog, goalTarget) / goalTarget) * 100);

  const cards = [
    { title: "AI Generator", icon: <Sparkles size={18} />, path: "/generate", desc: "Build personalized, AI-powered outreach drafts tailored to specific roles" },
    { title: "Resume Checklist", icon: <FileText size={18} />, path: "/checklist", desc: "Scan and modify resume components matching target companies" },
    { title: "Message Scorer", icon: <MessageSquare size={18} />, path: "/scorer", desc: "Evaluate draft quality and apply grammar + call-to-action suggestions" },
    { title: "Outreach Goals", icon: <Target size={18} />, path: "/goals", desc: "Stay accountable by targeting daily and weekly outreaches" },
  ];

  const search = (role) => {
    if (!company.trim()) return alert("Enter a target company name first!");
    const query = `${role} at ${company} site:linkedin.com/in`;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  // SVG parameters for stats rings
  const radius = 18;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar title={`Welcome back, ${firstName} 👋`} />
        
        <motion.main 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="p-8 space-y-8 max-w-6xl w-full mx-auto pb-16"
        >
          {/* STATS SECTION WITH GLOWING STAT RINGS */}
          <div className="grid md:grid-cols-3 gap-6">
            
            {/* Stat Card 1: Referrals Sent */}
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="glass-panel border-white/5 p-6 rounded-2xl relative overflow-hidden flex items-center justify-between group transition-all duration-300 hover:border-purple-500/20"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Referrals Sent</span>
                <h3 className="text-3xl font-black text-white tracking-tight">{referrals.length}</h3>
                <p className="text-[10px] text-purple-400 mt-1 font-semibold flex items-center gap-1">
                  <TrendingUp size={10} /> Active tracking logs
                </p>
              </div>
              <div className="relative w-12 h-12 flex items-center justify-center bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                <Briefcase size={20} />
              </div>
            </motion.div>

            {/* Stat Card 2: Reply Rate */}
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="glass-panel border-white/5 p-6 rounded-2xl relative overflow-hidden flex items-center justify-between group transition-all duration-300 hover:border-cyan-500/20"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Reply Rate</span>
                <h3 className="text-3xl font-black text-white tracking-tight">{replyRatePct}%</h3>
                <p className="text-[10px] text-cyan-400 mt-1 font-semibold flex items-center gap-1">
                  <TrendingUp size={10} /> {repliedCount} Total replies
                </p>
              </div>

              {/* Glowing SVG Ring */}
              <div className="relative w-12 h-12 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="24" cy="24" r={radius} className="stroke-white/5" strokeWidth="3" fill="transparent" />
                  <circle
                    cx="24"
                    cy="24"
                    r={radius}
                    className="stroke-cyan-500 transition-all duration-1000 ease-out"
                    strokeWidth="3"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (replyRatePct / 100) * circumference}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-cyan-400">
                  {replyRatePct}%
                </div>
              </div>
            </motion.div>

            {/* Stat Card 3: Goals Completed */}
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="glass-panel border-white/5 p-6 rounded-2xl relative overflow-hidden flex items-center justify-between group transition-all duration-300 hover:border-emerald-500/20"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Weekly Goals</span>
                <h3 className="text-3xl font-black text-white tracking-tight">{thisWeekLog}/{goalTarget}</h3>
                <p className="text-[10px] text-emerald-400 mt-1 font-semibold flex items-center gap-1">
                  <TrendingUp size={10} /> {goalCompletionPct}% completed
                </p>
              </div>

              {/* Glowing SVG Ring */}
              <div className="relative w-12 h-12 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="24" cy="24" r={radius} className="stroke-white/5" strokeWidth="3" fill="transparent" />
                  <circle
                    cx="24"
                    cy="24"
                    r={radius}
                    className="stroke-emerald-500 transition-all duration-1000 ease-out"
                    strokeWidth="3"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (goalCompletionPct / 100) * circumference}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-emerald-400">
                  {goalCompletionPct}%
                </div>
              </div>
            </motion.div>

          </div>

          {/* GRID WORKSPACE PANELS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-widest text-gray-400">Outreach Workspace</h3>
              <span className="text-[10px] text-gray-500 font-bold">SELECT UTILITY TOOL</span>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {cards.map((c, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  whileHover={{ y: -4 }}
                  onClick={() => navigate(c.path)}
                  className="cursor-pointer glass-panel border-white/5 p-5 rounded-2xl hover:border-purple-500/20 hover:bg-white/[0.04] transition-all duration-300 flex flex-col justify-between group min-h-[140px]"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5 text-purple-400">
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center group-hover:scale-105 transition-transform duration-300 shrink-0">
                        {c.icon}
                      </div>
                      <h4 className="text-xs font-bold text-white tracking-tight">{c.title}</h4>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-relaxed font-medium">{c.desc}</p>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-purple-400 font-bold self-end mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span>Open Tool</span>
                    <ChevronRight size={10} />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* LINKEDIN OUTREACH FINDER WIDGET */}
          <motion.div 
            variants={itemVariants}
            className="glass-panel border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-purple-500/20 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center gap-3 mb-4 text-purple-400">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                <Search size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-widest">LinkedIn Connection Finder</h3>
                <p className="text-[10px] text-gray-500 mt-0.5">Quickly query LinkedIn contacts at your target companies</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <input
                placeholder="Enter company name (e.g. Swiggy, Microsoft, Razorpay)"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && search("software engineer")}
                className="flex-1 glass-input px-4 py-3 rounded-xl text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "Software Engineers", role: "software engineer", color: "bg-purple-600/15 border-purple-500/20 text-purple-300 hover:bg-purple-500/35 hover:border-purple-400/30" },
                { label: "Engineering Managers", role: "engineering manager", color: "bg-indigo-600/15 border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/35 hover:border-indigo-400/30" },
                { label: "HR / Recruiters", role: "recruiter", color: "bg-cyan-600/15 border-cyan-500/20 text-cyan-300 hover:bg-cyan-500/35 hover:border-cyan-400/30" },
                { label: "Product Managers", role: "product manager", color: "bg-pink-600/15 border-pink-500/20 text-pink-300 hover:bg-pink-500/35 hover:border-pink-400/30" },
              ].map(({ label, role, color }) => (
                <button
                  key={label}
                  onClick={() => search(role)}
                  className={`${color} px-4 py-2 border rounded-xl text-[10px] font-bold hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer`}
                >
                  {label}
                </button>
              ))}
            </div>
          </motion.div>

        </motion.main>
      </div>
    </div>
  );
}
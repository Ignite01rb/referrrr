// src/pages/Checklist.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  FileText,
  Bookmark,
  Calendar,
  AlertCircle,
  ChevronRight
} from "lucide-react";

const DEFAULT_ITEMS = [
  "Add company name in summary",
  "Match job description keywords",
  "Highlight relevant projects",
  "Quantify achievements (%, numbers)",
  "Check skill section matches JD",
  "Remove irrelevant experience",
  "Tailor job title to match role",
  "Update LinkedIn URL",
];

export default function Checklist() {
  const [checklists, setChecklists] = useLocalStorage("checklists", []);
  const [activeId, setActiveId] = useState(null);
  const [newCompany, setNewCompany] = useState("");
  const [newItem, setNewItem] = useState("");

  const createChecklist = () => {
    if (!newCompany.trim()) return;
    const checklist = {
      id: Date.now(),
      company: newCompany.trim(),
      createdAt: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      items: DEFAULT_ITEMS.map((text, i) => ({ id: i, text, done: false })),
    };
    setChecklists([checklist, ...checklists]);
    setActiveId(checklist.id);
    setNewCompany("");
  };

  const toggleItem = (checklistId, itemId) => {
    setChecklists(checklists.map(c =>
      c.id === checklistId
        ? { ...c, items: c.items.map(item => item.id === itemId ? { ...item, done: !item.done } : item) }
        : c
    ));
  };

  const addItem = (checklistId) => {
    if (!newItem.trim()) return;
    setChecklists(checklists.map(c =>
      c.id === checklistId
        ? { ...c, items: [...c.items, { id: Date.now(), text: newItem.trim(), done: false }] }
        : c
    ));
    setNewItem("");
  };

  const deleteChecklist = (id, e) => {
    e.stopPropagation();
    setChecklists(checklists.filter(c => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const active = checklists.find(c => c.id === activeId);
  const progress = active ? Math.round((active.items.filter(i => i.done).length / active.items.length) * 100) : 0;

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Resume Customizer Checklist 📋" />

        <div className="flex-1 flex overflow-hidden">
          {/* Left panel - list of checklists */}
          <div className="w-80 border-r border-white/5 bg-black/20 flex flex-col">
            <div className="p-4 border-b border-white/5 space-y-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Checklists</h3>
              <div className="flex gap-2">
                <input
                  value={newCompany}
                  onChange={e => setNewCompany(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && createChecklist()}
                  placeholder="Target company name..."
                  className="flex-1 bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none"
                />
                <button
                  onClick={createChecklist}
                  className="bg-purple-600 p-2 rounded-xl hover:bg-purple-500 text-white transition flex items-center justify-center cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {checklists.map(c => {
                const done = c.items.filter(i => i.done).length;
                const pct = Math.round((done / c.items.length) * 100);
                return (
                  <div
                    key={c.id}
                    onClick={() => setActiveId(c.id)}
                    className={`p-3.5 rounded-2xl cursor-pointer transition border flex flex-col gap-2 relative group ${
                      activeId === c.id 
                        ? "bg-purple-600/10 border-purple-500/40 shadow-sm" 
                        : "bg-[#090d16]/30 border-white/5 hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white tracking-tight line-clamp-1">{c.company}</p>
                      <button
                        onClick={e => deleteChecklist(c.id, e)}
                        className="text-gray-500 hover:text-rose-400 p-1 rounded opacity-0 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 bg-white/5 rounded-full h-1">
                        <div className="bg-purple-500 h-1 rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[10px] text-gray-500 font-bold">{pct}%</span>
                    </div>
                  </div>
                );
              })}
              {checklists.length === 0 && (
                <p className="text-xs text-gray-500 text-center py-12">No active checklists logged. Create one above!</p>
              )}
            </div>
          </div>

          {/* Right panel - checklist items */}
          <div className="flex-1 p-8 overflow-y-auto bg-[#030712]">
            <AnimatePresence mode="wait">
              {!active ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2"
                >
                  <Bookmark className="w-12 h-12 text-gray-600 animate-bounce" />
                  <p className="text-sm font-semibold">Select or create a checklist to get started</p>
                </motion.div>
              ) : (
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-3xl space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white tracking-tight">{active.company} Resume Audit</h3>
                      <p className="text-xs text-gray-500 mt-0.5">Created on {active.createdAt || "recent"}</p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="glass-panel border-white/5 p-4 rounded-2xl flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 mb-1.5 uppercase tracking-wider">
                        <span>Readiness Metrics</span>
                        <span className="text-purple-400">{progress}% Optimized</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Checklist items */}
                  <div className="space-y-2">
                    <AnimatePresence>
                      {active.items.map(item => (
                        <motion.div
                          key={item.id}
                          layout
                          onClick={() => toggleItem(active.id, item.id)}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition duration-200 select-none ${
                            item.done 
                              ? "bg-purple-950/5 border-purple-500/10 opacity-60" 
                              : "bg-white/5 border-white/5 hover:border-purple-500/20 hover:bg-white/[0.04]"
                          }`}
                        >
                          {item.done ? (
                            <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-gray-600 shrink-0" />
                          )}
                          <span className={`text-xs ${item.done ? "line-through text-gray-500" : "text-gray-200 font-medium"}`}>
                            {item.text}
                          </span>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Add item */}
                  <div className="flex gap-2 pt-2">
                    <input
                      value={newItem}
                      onChange={e => setNewItem(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && addItem(active.id)}
                      placeholder="Add custom verification item..."
                      className="flex-1 glass-input px-3.5 py-2.5 rounded-xl text-xs"
                    />
                    <button
                      onClick={() => addItem(active.id)}
                      disabled={!newItem.trim()}
                      className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed px-4 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer shadow-lg shadow-purple-600/15"
                    >
                      Add Item
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
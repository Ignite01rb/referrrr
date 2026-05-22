// src/pages/TemplateBuilder.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import { useLocalStorage } from "../hooks/useLocalStorage";
import {
  Plus,
  Trash2,
  Copy,
  Check,
  Search,
  BookOpen,
  Sliders,
  Sparkles,
  Edit3,
  Bookmark,
  ChevronRight,
  Code
} from "lucide-react";

// System templates (the 30 static library templates)
const SYSTEM_TEMPLATES = [
  // Referral (7)
  {
    id: "sys_101",
    type: "referral",
    title: "Referral – Crisp Professional",
    message: `Hi,\n\nI hope you're doing well. I came across the {role} opportunity at {company} and it strongly aligns with my interests.\n\nI’ve been consistently building projects and sharpening problem-solving skills with a focus on clean, scalable code.\n\nIf you feel my profile could be a good fit, I would really appreciate a referral or any guidance.\n\nThanks for your time!\n\nBest regards,\n{your_name}`
  },
  {
    id: "sys_102",
    type: "referral",
    title: "Referral – Impact Focused",
    message: `Hi,\n\nWhile exploring roles at {company}, the {role} position stood out due to the impact your team creates.\n\nMy recent work has focused on building practical solutions and improving performance through structured thinking.\n\nA referral or any pointers would mean a lot. Thank you for considering!\n\nBest,\n{your_name}`
  },
  {
    id: "sys_103",
    type: "referral",
    title: "Referral – With Achievements",
    message: `Hi,\n\nI found the {role} opening at {company} and wanted to reach out.\n\nRecently, I’ve worked on projects involving real-world problem solving and optimized implementations. I enjoy breaking problems down and iterating on better solutions.\n\nIf possible, I’d be grateful for a referral.\n\nAppreciate your time!\n\nBest regards,\n{your_name}`
  },
  {
    id: "sys_104",
    type: "referral",
    title: "Referral – Learning Driven",
    message: `Hi,\n\nI’m exploring the {role} role at {company}. Your team’s work really excites me.\n\nMy focus has been on continuous learning, building projects, and improving code quality.\n\nWould appreciate any guidance or a referral if you feel it fits.\n\nThank you!\n{your_name}`
  },
  {
    id: "sys_105",
    type: "referral",
    title: "Referral – Direct & Polite",
    message: `Hi,\n\nI’m interested in the {role} position at {company}.\n\nI’ve been consistently working on my skills through hands-on projects and problem solving.\n\nIf you’re comfortable, I’d truly appreciate a referral.\n\nThanks a lot!\n{your_name}`
  },
  {
    id: "sys_106",
    type: "referral",
    title: "Referral – Enthusiastic",
    message: `Hi,\n\nThe {role} role at {company} caught my attention and I’m excited about the opportunity.\n\nI enjoy solving challenging problems and continuously improving my approach.\n\nA referral would really help—thanks for considering!\n\nBest,\n{your_name}`
  },
  {
    id: "sys_107",
    type: "referral",
    title: "Referral – Strong Close",
    message: `Hi,\n\nI came across the {role} opportunity at {company}.\n\nI’ve been building practical projects and focusing on writing efficient, scalable solutions.\n\nWould appreciate your support with a referral.\n\nLooking forward to your response!\n\n{your_name}`
  },

  // Cold Email (7)
  {
    id: "sys_201",
    type: "cold",
    title: "Cold – Formal Application",
    message: `Subject: Application for {role} at {company}\n\nHi,\n\nI’m reaching out regarding the {role} position at {company}.\n\nI’ve been developing my skills through projects and problem solving, with a focus on clean and efficient solutions.\n\nI’d love to contribute and grow with your team.\n\nLooking forward to hearing from you.\n\nBest regards,\n{your_name}`
  },
  {
    id: "sys_202",
    type: "cold",
    title: "Cold – Short & Direct",
    message: `Subject: {role} Opportunity\n\nHi,\n\nI’m interested in the {role} role at {company}. I’ve been actively working on building projects and strengthening my fundamentals.\n\nWould love to connect and explore opportunities.\n\nThanks!\n{your_name}`
  },
  {
    id: "sys_203",
    type: "cold",
    title: "Cold – Skills Highlight",
    message: `Subject: Application for {role}\n\nHi,\n\nI’m applying for the {role} position at {company}. My recent work includes building real-world applications and improving performance.\n\nExcited to contribute and learn.\n\nRegards,\n{your_name}`
  },
  {
    id: "sys_204",
    type: "cold",
    title: "Cold – Enthusiastic",
    message: `Subject: Excited about {role} at {company}\n\nHi,\n\nThe {role} opportunity at {company} really excites me. I’ve been building projects and improving problem-solving skills consistently.\n\nWould love to discuss further!\n\nBest,\n{your_name}`
  },
  {
    id: "sys_205",
    type: "cold",
    title: "Cold – Value Driven",
    message: `Subject: Contribution to {company}\n\nHi,\n\nI’m interested in contributing as a {role} at {company}. My work focuses on efficient solutions and continuous improvement.\n\nLooking forward to connecting.\n\n{your_name}`
  },
  {
    id: "sys_206",
    type: "cold",
    title: "Cold – Friendly",
    message: `Subject: Quick Connect\n\nHi,\n\nHope you're doing well. I’m exploring {role} roles at {company} and would love to connect.\n\nThanks!\n{your_name}`
  },
  {
    id: "sys_207",
    type: "cold",
    title: "Cold – Professional Long",
    message: `Subject: Application for {role}\n\nHi,\n\nI’m writing to express my interest in the {role} role at {company}. My focus has been on building projects and improving structured problem-solving.\n\nI’d be excited to contribute and grow within your team.\n\nThank you for your time.\n\nBest regards,\n{your_name}`
  },

  // LinkedIn Hook (6)
  {
    id: "sys_301",
    type: "linkedin",
    title: "LinkedIn – Short Connect",
    message: `Hi,\n\nI came across your profile while exploring {role} roles at {company}.\n\nWould love to connect and learn from your experience!`
  },
  {
    id: "sys_302",
    type: "linkedin",
    title: "LinkedIn – Friendly",
    message: `Hi,\n\nYour work at {company} looks really interesting. I’m exploring {role} opportunities and would love to connect.`
  },
  {
    id: "sys_303",
    type: "linkedin",
    title: "LinkedIn – Curious",
    message: `Hi,\n\nI’m curious about your journey at {company}. I’m currently aiming for a {role} position and would love to learn from you.`
  },
  {
    id: "sys_304",
    type: "linkedin",
    title: "LinkedIn – Minimal",
    message: `Hi,\n\nExploring {role} roles at {company}. Let’s connect!`
  },
  {
    id: "sys_305",
    type: "linkedin",
    title: "LinkedIn – Insightful",
    message: `Hi,\n\nYour experience at {company} is inspiring. I’d love to connect and gain insights into the {role} path.`
  },
  {
    id: "sys_306",
    type: "linkedin",
    title: "LinkedIn – Professional",
    message: `Hi,\n\nI’m exploring opportunities at {company} for {role}. It would be great to connect and learn from your experience.`
  },

  // Follow-up (5)
  {
    id: "sys_401",
    type: "followup",
    title: "Follow-up – Gentle",
    message: `Hi,\n\nJust following up on my previous message regarding the {role} role at {company}.\n\nWould really appreciate any update.\n\nThanks!`
  },
  {
    id: "sys_402",
    type: "followup",
    title: "Follow-up – Polite",
    message: `Hi,\n\nI wanted to check in again about the {role} opportunity at {company}.\n\nLooking forward to your response.`
  },
  {
    id: "sys_403",
    type: "followup",
    title: "Follow-up – Short",
    message: `Hi,\n\nJust a quick follow-up regarding my earlier message on {role} at {company}.\n\nThanks!`
  },
  {
    id: "sys_404",
    type: "followup",
    title: "Follow-up – Friendly",
    message: `Hi,\n\nHope you're doing well. Just checking in on my previous message about the {role} role.\n\nAppreciate your time!`
  },
  {
    id: "sys_405",
    type: "followup",
    title: "Follow-up – Direct",
    message: `Hi,\n\nFollowing up regarding the {role} role at {company}. Would love any update.\n\nThanks!`
  },

  // Recruiter Pitch (5)
  {
    id: "sys_501",
    type: "hr",
    title: "HR – General Inquiry",
    message: `Hi,\n\nI’m exploring opportunities for {role} at {company}. Could you please guide me regarding relevant openings?\n\nThanks!`
  },
  {
    id: "sys_502",
    type: "hr",
    title: "HR – Formal",
    message: `Hi,\n\nI’m interested in opportunities at {company} for the {role} position. Would appreciate your guidance.\n\nBest regards,\n{your_name}`
  },
  {
    id: "sys_503",
    type: "hr",
    title: "HR – Friendly",
    message: `Hi,\n\nI hope you're doing well. I’m exploring {role} roles at {company} and would love your guidance.\n\nThanks!`
  },
  {
    id: "sys_504",
    type: "hr",
    title: "HR – Direct",
    message: `Hi,\n\nCould you please let me know about openings for {role} at {company}?\n\nThanks!`
  },
  {
    id: "sys_505",
    type: "hr",
    title: "HR – Detailed",
    message: `Hi,\n\nI’m reaching out regarding potential opportunities for {role} at {company}. My focus has been on building projects and improving problem-solving skills.\n\nWould appreciate any guidance.\n\nBest,\n{your_name}`
  }
];

const DEFAULT_CUSTOM_TEMPLATES = [
  {
    id: "cust_1",
    type: "linkedin",
    title: "Quick Chat Hook",
    message: `Hi {name},\n\nI came across your profile and noticed you work at {company} as a {role}. I'm really interested in the {target_role} position there and would love to learn more about the team.\n\nWould you be open to a quick 15-minute chat? I'd really appreciate any insights you could share.\n\nThanks so much!\n{your_name}`
  },
  {
    id: "cust_2",
    type: "referral",
    title: "Resume Attachment Request",
    message: `Hi {name},\n\nI hope you're doing well! I'm currently exploring opportunities at {company} and noticed the {target_role} opening.\n\nI'd be incredibly grateful if you could refer me or point me in the right direction. I've attached my resume for your reference.\n\nThanks a lot!\n{your_name}`
  }
];

function fillTemplate(body, vars) {
  let filled = body;
  Object.entries(vars).forEach(([k, v]) => {
    filled = filled.replaceAll(`{${k}}`, v || `{${k}}`);
  });
  return filled;
}

export default function TemplatesBuilder() {
  const [activeTab, setActiveTab] = useState("system"); // system vs custom
  const [customTemplates, setCustomTemplates] = useLocalStorage("customTemplates", DEFAULT_CUSTOM_TEMPLATES);
  const [sysFilter, setSysFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Selected Template
  const [selectedTemplateId, setSelectedTemplateId] = useState(SYSTEM_TEMPLATES[0].id);
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState("");
  const [editTitle, setEditTitle] = useState("");
  const [editType, setEditType] = useState("referral");
  const [vars, setVars] = useState({});
  const [copied, setCopied] = useState(false);

  // Active Template Object
  const activeTemplate = 
    activeTab === "system" 
      ? SYSTEM_TEMPLATES.find(t => t.id === selectedTemplateId)
      : customTemplates.find(t => t.id === selectedTemplateId) || customTemplates[0];

  // Extract {placeholders} from template body
  const placeholders = activeTemplate
    ? [...new Set([...activeTemplate.message.matchAll(/\{(\w+)\}/g)].map(m => m[1]))]
    : [];

  const handleCopy = () => {
    if (!activeTemplate) return;
    const text = fillTemplate(activeTemplate.message, vars);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Custom Templates Actions
  const handleSaveEdit = () => {
    if (!editTitle.trim() || !editBody.trim()) return alert("Title and Body are required!");
    setCustomTemplates(
      customTemplates.map(t => 
        t.id === selectedTemplateId 
          ? { ...t, title: editTitle, message: editBody, type: editType } 
          : t
      )
    );
    setEditing(false);
  };

  const handleStartEdit = () => {
    if (!activeTemplate) return;
    setEditBody(activeTemplate.message);
    setEditTitle(activeTemplate.title);
    setEditType(activeTemplate.type);
    setEditing(true);
  };

  const handleAddTemplate = () => {
    const newId = `cust_${Date.now()}`;
    const newT = {
      id: newId,
      type: "referral",
      title: "New Custom Template",
      message: "Hi {name},\n\nI wanted to reach out regarding the {role} at {company}..."
    };
    setCustomTemplates([newT, ...customTemplates]);
    setSelectedTemplateId(newId);
    setEditBody(newT.message);
    setEditTitle(newT.title);
    setEditType(newT.type);
    setEditing(true);
  };

  const handleDeleteTemplate = (id, e) => {
    e.stopPropagation();
    const updated = customTemplates.filter(t => t.id !== id);
    setCustomTemplates(updated);
    if (selectedTemplateId === id) {
      setSelectedTemplateId(updated[0]?.id || "");
    }
  };

  const handleSaveToCustom = () => {
    if (!activeTemplate) return;
    const newId = `cust_${Date.now()}`;
    const copiedT = {
      id: newId,
      type: activeTemplate.type,
      title: `${activeTemplate.title} (Copy)`,
      message: activeTemplate.message
    };
    setCustomTemplates([copiedT, ...customTemplates]);
    setActiveTab("custom");
    setSelectedTemplateId(newId);
    setVars({});
  };

  // Filter lists
  const filteredSystemTemplates = SYSTEM_TEMPLATES.filter(t => {
    const matchesFilter = sysFilter === "all" || t.type === sysFilter;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Message Templates Library 📄" />

        <div className="flex-1 flex overflow-hidden">
          {/* LEFT SIDEBAR: TEMPLATES SEARCH & CHOOSE */}
          <div className="w-80 border-r border-white/5 bg-black/20 flex flex-col">
            
            {/* Tab selection */}
            <div className="p-4 border-b border-white/5 flex gap-2">
              <button
                onClick={() => {
                  setActiveTab("system");
                  setEditing(false);
                  setSelectedTemplateId(SYSTEM_TEMPLATES[0].id);
                  setVars({});
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === "system"
                    ? "bg-purple-600/10 border border-purple-500/30 text-purple-400"
                    : "bg-white/5 text-gray-400 border border-transparent hover:bg-white/10"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Library
              </button>
              <button
                onClick={() => {
                  setActiveTab("custom");
                  setEditing(false);
                  setSelectedTemplateId(customTemplates[0]?.id || "");
                  setVars({});
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === "custom"
                    ? "bg-purple-600/10 border border-purple-500/30 text-purple-400"
                    : "bg-white/5 text-gray-400 border border-transparent hover:bg-white/10"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" /> Custom
              </button>
            </div>

            {/* Catalog list view for System Library */}
            {activeTab === "system" ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Search */}
                <div className="p-4 border-b border-white/5 relative">
                  <input
                    type="text"
                    placeholder="Search library templates..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-xl py-2 pl-9 pr-4 text-xs focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none"
                  />
                  <Search className="w-4 h-4 text-gray-500 absolute left-7 top-7" />
                </div>

                {/* Sub filter tabs */}
                <div className="px-4 py-3 border-b border-white/5 flex gap-1 overflow-x-auto no-scrollbar scrollbar-none shrink-0">
                  {["all", "referral", "cold", "linkedin", "followup", "hr"].map(f => (
                    <button
                      key={f}
                      onClick={() => setSysFilter(f)}
                      className={`px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider shrink-0 transition cursor-pointer ${
                        sysFilter === f
                          ? "bg-purple-600 text-white"
                          : "bg-white/5 text-gray-500 hover:text-white"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {/* Scroller list */}
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {filteredSystemTemplates.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTemplateId(t.id);
                        setVars({});
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition flex flex-col justify-between items-start gap-1 cursor-pointer ${
                        selectedTemplateId === t.id
                          ? "bg-purple-600/10 border-purple-500 shadow-sm"
                          : "bg-[#090d16]/30 border-white/5 hover:bg-white/[0.02]"
                      }`}
                    >
                      <h4 className="text-xs font-bold text-white tracking-tight line-clamp-1">{t.title}</h4>
                      <span className="text-[9px] uppercase font-bold tracking-wider text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">
                        {t.type}
                      </span>
                    </button>
                  ))}
                  {filteredSystemTemplates.length === 0 && (
                    <p className="text-xs text-gray-500 text-center py-8">No matching templates found.</p>
                  )}
                </div>
              </div>
            ) : (
              // Custom workspace templates list
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="p-4 border-b border-white/5 flex justify-between items-center">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Your Worksheets</h3>
                  <button
                    onClick={handleAddTemplate}
                    className="p-1.5 bg-purple-600 hover:bg-purple-500 rounded-lg text-white transition flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {customTemplates.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => {
                        setSelectedTemplateId(t.id);
                        setEditing(false);
                        setVars({});
                      }}
                      className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between group cursor-pointer ${
                        selectedTemplateId === t.id
                          ? "bg-purple-600/10 border-purple-500 shadow-sm"
                          : "bg-[#090d16]/30 border-white/5 hover:bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex flex-col gap-1 overflow-hidden">
                        <h4 className="text-xs font-bold text-white tracking-tight line-clamp-1">{t.title}</h4>
                        <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400 w-fit">
                          {t.type}
                        </span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteTemplate(t.id, e)}
                        className="text-gray-500 hover:text-rose-400 p-1 rounded opacity-0 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {customTemplates.length === 0 && (
                    <p className="text-xs text-gray-500 text-center py-8">Build custom script models.</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* MAIN SPACE: EDIT / FILL & PREVIEW */}
          <div className="flex-1 p-8 overflow-y-auto bg-[#030712]">
            {!activeTemplate ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2">
                <Bookmark className="w-12 h-12 text-gray-600 animate-bounce" />
                <p className="text-sm font-semibold">Select a template category to begin</p>
              </div>
            ) : editing ? (
              <motion.div
                key="editor-form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl space-y-6 glass-panel p-6 rounded-2xl"
              >
                <div>
                  <h3 className="text-lg font-bold">Edit Custom Template</h3>
                  <p className="text-xs text-gray-400 mt-0.5">Use variables inside braces like {"{name}"}, {"{company}"}, or {"{role}"}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Template Name</label>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Category</label>
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value)}
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-sm"
                    >
                      <option value="referral">Referral Request</option>
                      <option value="cold">Cold Email</option>
                      <option value="linkedin">LinkedIn Hook</option>
                      <option value="followup">Follow-up</option>
                      <option value="hr">Recruiter Pitch</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">Template Body</label>
                  <textarea
                    value={editBody}
                    onChange={(e) => setEditBody(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-sm h-60 resize-none font-mono scrollbar-thin"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleSaveEdit}
                    className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="px-5 py-2.5 bg-white/5 border border-white/5 rounded-xl text-xs font-semibold hover:bg-white/10 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              // Display side-by-side variable inputs and live updating preview card
              <motion.div
                key="preview-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid lg:grid-cols-2 gap-8 items-start max-w-5xl"
              >
                {/* Left: Input parameters */}
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-bold tracking-tight text-white">{activeTemplate.title}</h3>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded mt-1.5 inline-block">
                        {activeTemplate.type}
                      </span>
                    </div>
                    {activeTab === "custom" ? (
                      <button
                        onClick={handleStartEdit}
                        className="px-3.5 py-1.5 bg-purple-600/15 border border-purple-500/20 text-xs text-purple-400 rounded-lg hover:bg-purple-600/25 transition flex items-center gap-1.5 cursor-pointer font-semibold"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Template
                      </button>
                    ) : (
                      <button
                        onClick={handleSaveToCustom}
                        className="px-3.5 py-1.5 bg-white/5 border border-white/5 text-xs text-gray-300 rounded-lg hover:bg-white/10 transition flex items-center gap-1.5 cursor-pointer font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" /> Save Workspace
                      </button>
                    )}
                  </div>

                  {placeholders.length > 0 ? (
                    <div className="glass-panel rounded-2xl p-5 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                        Fill Variables
                      </h4>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {placeholders.map((p) => (
                          <div key={p} className="space-y-1">
                            <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">
                              {p.replace(/_/g, " ")}
                            </label>
                            <input
                              type="text"
                              value={vars[p] || ""}
                              placeholder={`Insert ${p.replace(/_/g, " ")}`}
                              onChange={(e) => setVars({ ...vars, [p]: e.target.value })}
                              className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-5 text-center text-xs text-gray-500">
                      No variable placeholders detected in this template.
                    </div>
                  )}
                </div>

                {/* Right: Live-updating Preview Card */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-purple-400" />
                    Live Preview
                  </h4>

                  <div className="border border-white/10 rounded-2xl bg-black/60 font-mono shadow-2xl overflow-hidden">
                    <div className="bg-white/[0.03] px-4 py-3 border-b border-white/5 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                      <span className="ml-2.5 text-[9px] uppercase font-bold tracking-wider text-gray-500">outreach-script.txt</span>
                    </div>

                    <div className="p-6 text-sm text-gray-300 whitespace-pre-wrap font-sans leading-relaxed min-h-[220px]">
                      {fillTemplate(activeTemplate.message, vars)}
                    </div>
                  </div>

                  <button
                    onClick={handleCopy}
                    className={`w-full py-3.5 rounded-xl transition text-sm font-bold flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                      copied
                        ? "bg-emerald-600 text-white shadow-emerald-600/20"
                        : "bg-purple-600 text-white hover:bg-purple-500 shadow-purple-600/20"
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" /> Message Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" /> Copy Formatted Message
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
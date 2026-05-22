// src/pages/Profile.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import {
  Camera,
  Mail,
  Contact,
  MapPin,
  Save,
  LogOut,
  User,
  Plus,
  X,
  FileText,
  Briefcase
} from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useLocalStorage("userProfile", {
    name: "",
    role: "",
    location: "",
    linkedin: "",
    bio: "",
    skills: ["React", "Node.js", "Javascript"],
  });

  const [name, setName] = useState(profile.name || user?.user_metadata?.full_name || "");
  const [email] = useState(user?.email || "");
  const [role, setRole] = useState(profile.role || "");
  const [location, setLocation] = useState(profile.location || "");
  const [linkedin, setLinkedin] = useState(profile.linkedin || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [skills, setSkills] = useState(profile.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [saved, setSaved] = useState(false);

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

  const addSkill = (e) => {
    if (e.key === "Enter" && skillInput.trim()) {
      if (!skills.includes(skillInput.trim())) {
        setSkills([...skills, skillInput.trim()]);
      }
      setSkillInput("");
    }
  };

  const handleAddSkillClick = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const saveProfile = () => {
    setProfile({ name, role, location, linkedin, bio, skills });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar title="Personal Profile Workspace 👤" />

        <main className="p-8 max-w-5xl w-full mx-auto space-y-6 pb-16">
          
          {/* Header row */}
          <div className="flex justify-between items-center pb-2">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">Your Credentials</h2>
              <p className="text-xs text-gray-500 mt-0.5">Customize your personal bio details, social links, and skills checklist</p>
            </div>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 border border-white/5 bg-white/5 hover:bg-rose-950/10 hover:border-rose-500/20 text-xs text-gray-400 hover:text-rose-400 rounded-xl transition flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Avatar & Summary panel */}
            <div className="md:col-span-4 space-y-6">
              <div className="glass-panel border-white/5 rounded-3xl p-6 flex flex-col items-center gap-4 text-center">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-xl shadow-purple-500/10">
                    {initials}
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 bg-purple-600 hover:bg-purple-500 text-white rounded-full flex items-center justify-center transition border-2 border-[#030712] shadow">
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">{name || "Your Name"}</h3>
                  <p className="text-xs text-gray-500 font-semibold mt-0.5">{role || "Add professional title"}</p>
                </div>

                <div className="w-full border-t border-white/5 pt-4 space-y-2.5 text-left text-xs text-gray-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                    <span className="truncate">{email || "Email unspecified"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                    <span>{location || "Location unspecified"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaLinkedin className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                    <span className="truncate">{linkedin || "LinkedIn link missing"}</span>
                  </div>
                </div>

                {/* Account details badge */}
                <div className="w-full bg-[#090d16] border border-white/5 rounded-xl p-3.5 text-left text-[10px] space-y-1">
                  <span className="font-bold text-gray-500 uppercase tracking-widest block">Authentication Method</span>
                  <span className="font-bold text-purple-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 inline-block animate-ping" />
                    {user?.app_metadata?.provider === "google" ? "Google Connected" : "Email & Password Secure"}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Form Inputs & Skills */}
            <div className="md:col-span-8 space-y-6">
              
              {/* Form Info panel */}
              <div className="glass-panel border-white/5 rounded-3xl p-6 space-y-5">
                <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest block border-b border-white/5 pb-2">Profile details</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Full Name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Raghav Sharma"
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Email (Read Only)</label>
                    <input
                      value={email}
                      readOnly
                      className="w-full bg-white/[0.02] border border-white/5 rounded-xl px-3.5 py-2.5 text-xs text-gray-600 cursor-not-allowed outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Job Title</label>
                    <input
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="e.g. SDE II / Frontend Lead"
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Location</label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Bangalore, IN"
                      className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">LinkedIn URL</label>
                  <input
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="linkedin.com/in/username"
                    className="w-full glass-input px-3.5 py-2.5 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Profile Summary / Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Brief summary describing your tech stack alignment..."
                    className="w-full glass-input px-4 py-3 rounded-xl text-xs h-24 resize-none leading-relaxed scrollbar-thin"
                  />
                </div>
              </div>

              {/* Skills Editor panel */}
              <div className="glass-panel border-white/5 rounded-3xl p-6 space-y-4">
                <span className="text-[10px] text-gray-500 uppercase font-black tracking-widest block border-b border-white/5 pb-2">Skills Checklist</span>
                
                {/* Animated active list chips */}
                <div className="flex flex-wrap gap-2 py-1">
                  <AnimatePresence>
                    {skills.map((skill) => (
                      <motion.span
                        key={skill}
                        layout
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className="flex items-center gap-1.5 text-xs bg-purple-500/10 border border-purple-500/20 text-purple-300 px-3 py-1.5 rounded-full font-bold group"
                      >
                        {skill}
                        <button
                          onClick={() => removeSkill(skill)}
                          className="text-gray-500 hover:text-rose-400 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                  {skills.length === 0 && (
                    <p className="text-xs text-gray-500 italic">No skills listed yet. Add some below.</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={addSkill}
                    placeholder="Add a skill badge (e.g. Next.js) and press Enter or Click '+'"
                    className="flex-1 glass-input px-3.5 py-2.5 rounded-xl text-xs"
                  />
                  <button
                    onClick={handleAddSkillClick}
                    disabled={!skillInput.trim()}
                    className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 p-2.5 rounded-xl text-white transition flex items-center justify-center cursor-pointer shadow-lg shadow-purple-600/15"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Save Controls */}
              <div className="flex justify-end pt-2">
                <button
                  onClick={saveProfile}
                  className="px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-lg shadow-purple-600/15"
                >
                  <Save className="w-4 h-4" />
                  {saved ? "Profile Saved" : "Save Workspace Changes"}
                </button>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
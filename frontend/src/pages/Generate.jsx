// src/pages/Generate.jsx
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Copy,
  Upload,
  ArrowRight,
  ArrowLeft,
  Check,
  RefreshCw,
  FileText,
  Mail,
  Link,
  UserPlus,
  Briefcase,
  AlertCircle,
  Code,
  Clock,
  Coffee,
} from "lucide-react";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import { generateAI, uploadResume, extractResume } from "../services/api";
import { useAuth } from "../hooks/useAuth";

export default function Generate() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [jobId, setJobId] = useState("");
  const [connectionHook, setConnectionHook] = useState("");
  const [experience, setExperience] = useState("");
  const [highlight, setHighlight] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const [type, setType] = useState("referral");
  const [tone, setTone] = useState("warm");
  const [variantSeed, setVariantSeed] = useState(0);

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [detectedSkills, setDetectedSkills] = useState([]);
  const [resumeText, setResumeText] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [message, setMessage] = useState("");
  const [typed, setTyped] = useState("");
  const [copied, setCopied] = useState(false);

  const typeIntervalRef = useRef(null);

  useEffect(() => {
    try {
      const savedProfile = JSON.parse(
        localStorage.getItem("userProfile") || "{}"
      );
      if (!name) {
        setName(savedProfile.name || user?.user_metadata?.full_name || "");
      }
      if (!role && savedProfile.role) {
        setRole(savedProfile.role);
      }
      if (!portfolioUrl && savedProfile.linkedin) {
        setPortfolioUrl(savedProfile.linkedin);
      }
      if (
        detectedSkills.length === 0 &&
        Array.isArray(savedProfile.skills) &&
        savedProfile.skills.length > 0
      ) {
        setDetectedSkills(savedProfile.skills);
        setSelectedSkills(savedProfile.skills.slice(0, 3));
      }
    } catch {
      // ignore malformed localStorage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    return () => {
      if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    };
  }, []);

  // Resume Upload & Process
  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Only PDF resumes are supported currently.");
      return;
    }

    setUploading(true);

    try {
      const uploadRes = await uploadResume(file);
      setResumeText(uploadRes.resumeText);

      const extractRes = await extractResume(uploadRes.resumeText);

      if (extractRes.name) setName(extractRes.name);
      if (extractRes.role) setRole(extractRes.role);
      if (extractRes.skills?.length) {
        setDetectedSkills(extractRes.skills);
        setSelectedSkills(extractRes.skills.slice(0, 3));
      }

      setStep(2);
    } catch (err) {
      console.error("Resume processing failed:", err);
      alert("Failed to parse resume. You can still input details manually!");
    } finally {
      setUploading(false);
    }
  };

  // Skill Chip Toggle
  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter((s) => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  // Custom addition of skills
  const [newSkill, setNewSkill] = useState("");
  const handleAddSkill = (e) => {
    if (e.key === "Enter" && newSkill.trim()) {
      const trimmed = newSkill.trim();
      if (!detectedSkills.includes(trimmed)) {
        setDetectedSkills([...detectedSkills, trimmed]);
      }
      if (!selectedSkills.includes(trimmed)) {
        setSelectedSkills([...selectedSkills, trimmed]);
      }
      setNewSkill("");
    }
  };

  // Typing Effect
  const typeEffect = (text) => {
    if (typeIntervalRef.current) clearInterval(typeIntervalRef.current);
    setTyped("");
    setIsTyping(true);
    let i = 0;
    typeIntervalRef.current = setInterval(() => {
      i += 1;
      setTyped(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(typeIntervalRef.current);
        typeIntervalRef.current = null;
        setIsTyping(false);
      }
    }, 8);
  };

  // Generate Message
  const handleGenerate = async (isRegenerate = false) => {
    if (!name.trim() || !company.trim() || !role.trim()) {
      alert("Please fill in your name, target company, and role first.");
      return;
    }

    const nextSeed = isRegenerate ? variantSeed + 1 : variantSeed;
    if (isRegenerate) setVariantSeed(nextSeed);

    setIsGenerating(true);
    setStep(4);
    setMessage("");
    setTyped("Analyzing your context and composing a genuine draft... ✍️");

    try {
      const res = await generateAI({
        company: company.trim(),
        role: role.trim(),
        type,
        name: name.trim(),
        resumeText,
        skills: selectedSkills,
        recipientName: recipientName.trim(),
        jobId: jobId.trim(),
        connectionHook: connectionHook.trim(),
        experience: experience.trim(),
        highlight: highlight.trim(),
        portfolioUrl: portfolioUrl.trim(),
        tone,
        variantSeed: nextSeed,
      });

      if (res.message) {
        setMessage(res.message);
        typeEffect(res.message);
      } else {
        setTyped("Error generating message. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setTyped(
        "Failed to connect to the generator model. Verify server connection."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Copy Clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(message || typed);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stepsList = [
    { number: 1, label: "Resume Upload" },
    { number: 2, label: "Context & Target" },
    { number: 3, label: "Format & Tone" },
    { number: 4, label: "AI Output" },
  ];

  const outreachTypes = [
    {
      id: "referral",
      title: "Referral Request",
      desc: "Warm ask to an employee with job ID & proof of work.",
      icon: <UserPlus className="w-4 h-4" />,
    },
    {
      id: "cold",
      title: "Cold Email",
      desc: "Detailed value pitch for hiring managers or engineers.",
      icon: <Mail className="w-4 h-4" />,
    },
    {
      id: "linkedin",
      title: "LinkedIn Hook",
      desc: "Crisp connection note under LinkedIn's 300-char limit.",
      icon: <Link className="w-4 h-4" />,
    },
    {
      id: "hr",
      title: "Recruiter Pitch",
      desc: "Direct fit summary tailored for Talent Acquisition.",
      icon: <Briefcase className="w-4 h-4" />,
    },
    {
      id: "followup",
      title: "Follow-up Nudge",
      desc: "Polite, zero-guilt bump when you haven't heard back.",
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: "coffee",
      title: "Coffee Chat",
      desc: "Low-pressure 15-min informational chat request.",
      icon: <Coffee className="w-4 h-4" />,
    },
  ];

  const toneOptions = [
    { id: "warm", label: "Warm & Genuine" },
    { id: "direct", label: "Crisp & Direct" },
    { id: "story", label: "Impact-Driven" },
    { id: "casual", label: "Friendly Peer" },
  ];

  const activeText = isTyping ? typed : message || typed;
  const charCount = activeText.length;
  const wordCount = activeText.trim() ? activeText.trim().split(/\s+/).length : 0;

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />

      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar title="AI Outreach Generator" />

        <main className="p-8 max-w-5xl w-full mx-auto space-y-8 pb-16">
          {/* STEPPER PROGRESS BAR */}
          <div className="flex justify-between items-center max-w-3xl mx-auto mb-10 relative">
            <div className="absolute left-0 right-0 top-1/2 h-[2px] bg-white/5 -translate-y-1/2 z-0" />
            <div
              className="absolute left-0 top-1/2 h-[2px] bg-purple-500 -translate-y-1/2 z-0 transition-all duration-500 ease-in-out"
              style={{
                width: `${((step - 1) / (stepsList.length - 1)) * 100}%`,
              }}
            />

            {stepsList.map((s) => (
              <button
                key={s.number}
                onClick={() => {
                  if (s.number < step || (s.number === 4 && message)) {
                    setStep(s.number);
                  }
                }}
                disabled={s.number > step && !message}
                className="relative z-10 flex flex-col items-center group cursor-pointer focus:outline-none"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 border-2 ${
                    step >= s.number
                      ? "bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-500/20 scale-105"
                      : "bg-[#090d16] border-white/10 text-gray-500"
                  }`}
                >
                  {s.number < step ? <Check className="w-4 h-4" /> : s.number}
                </div>
                <span
                  className={`text-xs mt-2.5 font-semibold transition-all duration-300 ${
                    step >= s.number
                      ? "text-purple-400 font-bold"
                      : "text-gray-500"
                  }`}
                >
                  {s.label}
                </span>
              </button>
            ))}
          </div>

          {/* MAIN FORM PANEL */}
          <div className="glass-panel rounded-3xl p-8 relative overflow-hidden min-h-[420px] flex flex-col justify-between">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10 flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {/* STEP 1: RESUME UPLOAD */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-6 text-center max-w-xl mx-auto py-4"
                  >
                    <div className="w-16 h-16 mx-auto bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400 mb-2">
                      <Upload className="w-8 h-8 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Upload Your Resume</h3>
                      <p className="text-sm text-gray-400 mt-1.5 leading-relaxed">
                        Referrr parses your credentials to pre-fill names,
                        auto-detect skills, and weave real achievements into your
                        outreach.
                      </p>
                    </div>

                    <div className="border border-dashed border-white/10 hover:border-purple-500/30 bg-black/30 rounded-2xl p-8 cursor-pointer transition-all duration-300 relative group">
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFile}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={uploading}
                      />
                      <div className="space-y-3">
                        <FileText className="w-10 h-10 mx-auto text-gray-500 group-hover:text-purple-400 transition-colors" />
                        <p className="text-sm font-semibold text-gray-300">
                          {uploading
                            ? "Extracting profile text..."
                            : "Drag and drop your PDF here, or click to browse"}
                        </p>
                        <p className="text-xs text-gray-500">
                          Only PDF files supported (Max 5MB)
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-center items-center gap-4 pt-2">
                      <button
                        onClick={() => setStep(2)}
                        className="text-xs text-gray-400 hover:text-white font-bold transition flex items-center gap-1.5"
                      >
                        Skip & enter details manually{" "}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: PROFILE & TARGET CONTEXT */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-6 max-w-2xl mx-auto w-full py-2"
                  >
                    <div>
                      <h3 className="text-xl font-bold">
                        Target & Personalization Context
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">
                        Fill the basics plus any optional details below to make
                        the draft sound genuinely written by you.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Your Name *
                          </label>
                          <input
                            placeholder="e.g. Raaghav Bisht"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Target Company *
                          </label>
                          <input
                            placeholder="e.g. Swiggy"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Target Role *
                          </label>
                          <input
                            placeholder="e.g. Frontend Engineer"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Recipient Name (Optional)
                          </label>
                          <input
                            placeholder="e.g. Ananya (personalizes greeting)"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Job ID / Posting Link (Optional)
                          </label>
                          <input
                            placeholder="e.g. REQ-4821 or careers link"
                            value={jobId}
                            onChange={(e) => setJobId(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Your Experience (Optional)
                          </label>
                          <input
                            placeholder="e.g. 2+ yrs building React & Node apps"
                            value={experience}
                            onChange={(e) => setExperience(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            LinkedIn / Portfolio URL (Optional)
                          </label>
                          <input
                            placeholder="e.g. linkedin.com/in/your-handle"
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                          Why Them / Personalization Hook (Optional)
                        </label>
                        <input
                          placeholder="e.g. saw your post on scaling Swiggy's checkout API / fellow college alum"
                          value={connectionHook}
                          onChange={(e) => setConnectionHook(e.target.value)}
                          className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                          Key Achievement / Project Proof (Optional)
                        </label>
                        <input
                          placeholder="e.g. shipped a real-time analytics dashboard that cut page load by 40%"
                          value={highlight}
                          onChange={(e) => setHighlight(e.target.value)}
                          className="w-full glass-input px-4 py-2.5 rounded-xl text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                      <button
                        onClick={() => setStep(1)}
                        className="px-5 py-2.5 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition text-sm font-semibold flex items-center gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        onClick={() => {
                          if (!name.trim() || !company.trim() || !role.trim()) {
                            alert(
                              "Please fill Name, Target Company, and Target Role to proceed."
                            );
                            return;
                          }
                          setStep(3);
                        }}
                        className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 rounded-xl transition text-sm font-bold flex items-center gap-2 shadow-lg shadow-purple-600/25"
                      >
                        Next <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: OUTREACH FORMAT, TONE & SKILLS */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-6 py-2"
                  >
                    <div>
                      <h3 className="text-xl font-bold">
                        Outreach Format, Tone & Skills
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">
                        Pick the situation, choose your voice, and highlight
                        relevant skills.
                      </p>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-5">
                      {/* Left: Message Types */}
                      <div className="lg:col-span-7 space-y-3">
                        <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                          Outreach Format
                        </label>
                        <div className="grid sm:grid-cols-2 gap-2.5">
                          {outreachTypes.map((o) => (
                            <button
                              key={o.id}
                              onClick={() => setType(o.id)}
                              className={`p-3.5 rounded-xl text-left border transition-all duration-300 flex flex-col justify-between min-h-[96px] cursor-pointer ${
                                type === o.id
                                  ? "bg-purple-600/10 border-purple-500 shadow-inner"
                                  : "bg-black/30 border-white/5 hover:border-white/10 hover:bg-white/[0.02]"
                              }`}
                            >
                              <div
                                className={`p-1.5 rounded-lg w-fit ${
                                  type === o.id
                                    ? "text-purple-400 bg-purple-500/15"
                                    : "text-gray-400 bg-white/5"
                                }`}
                              >
                                {o.icon}
                              </div>
                              <div className="mt-2">
                                <h4 className="text-xs font-bold text-white">
                                  {o.title}
                                </h4>
                                <p className="text-[10px] text-gray-500 line-clamp-2 mt-0.5 leading-snug">
                                  {o.desc}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Right: Tone + Skills */}
                      <div className="lg:col-span-5 space-y-4 flex flex-col">
                        <div className="space-y-2.5">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                            Message Tone
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            {toneOptions.map((t) => (
                              <button
                                key={t.id}
                                onClick={() => setTone(t.id)}
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                                  tone === t.id
                                    ? "bg-purple-600/20 border-purple-500 text-purple-300"
                                    : "bg-black/30 border-white/5 text-gray-400 hover:border-white/10 hover:text-white"
                                }`}
                              >
                                {t.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2.5 flex-1 flex flex-col">
                          <label className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                            Highlight Skills
                          </label>
                          <div className="flex-1 bg-black/30 border border-white/5 p-4 rounded-xl space-y-3 flex flex-col justify-between min-h-[140px]">
                            {detectedSkills.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                                {detectedSkills.map((skill, index) => (
                                  <button
                                    key={index}
                                    onClick={() => toggleSkill(skill)}
                                    className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                      selectedSkills.includes(skill)
                                        ? "bg-purple-600/25 border-purple-400 text-purple-300"
                                        : "bg-white/5 border-white/5 text-gray-400 hover:border-white/10"
                                    }`}
                                  >
                                    {skill}
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-4 flex flex-col items-center justify-center text-gray-500">
                                <AlertCircle className="w-5 h-5 mb-1" />
                                <p className="text-xs">
                                  Add skills below to include them in your draft.
                                </p>
                              </div>
                            )}

                            <input
                              placeholder="Type a skill and press Enter to add..."
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                              onKeyDown={handleAddSkill}
                              className="w-full bg-black/40 border border-white/5 rounded-lg px-3 py-2 text-xs outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                      <button
                        onClick={() => setStep(2)}
                        className="px-5 py-2.5 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition text-sm font-semibold flex items-center gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button
                        onClick={() => handleGenerate(false)}
                        className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl transition text-sm font-bold flex items-center gap-2 shadow-lg shadow-purple-600/20"
                      >
                        <Sparkles className="w-4 h-4 animate-spin-slow" />{" "}
                        Generate Draft
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* STEP 4: CODE-EDITOR WORKSPACE OUTPUT */}
                {step === 4 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2">
                          <Code className="w-5 h-5 text-purple-400" />
                          Generated Outreach Script
                        </h3>
                        <p className="text-sm text-gray-400 mt-1">
                          Edit directly, regenerate for a fresh angle, or copy to
                          send.
                        </p>
                      </div>

                      {message && (
                        <button
                          onClick={() => handleGenerate(true)}
                          disabled={isGenerating}
                          className="px-3.5 py-1.5 bg-white/5 border border-white/5 text-xs text-gray-300 hover:text-white rounded-lg hover:bg-white/10 transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              isGenerating ? "animate-spin" : ""
                            }`}
                          />{" "}
                          New Variation
                        </button>
                      )}
                    </div>

                    {/* Code Editor Mock Glass Container */}
                    <div className="border border-white/10 rounded-2xl overflow-hidden bg-black/60 font-mono shadow-2xl relative">
                      <div className="bg-white/[0.03] px-4 py-3 border-b border-white/5 flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                          <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                          <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                          <span className="ml-2.5 text-[10px] uppercase font-bold tracking-widest text-gray-400">
                            referrr-{type}.txt
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-[10px]">
                          <span className="text-gray-500">
                            {wordCount} words
                          </span>
                          <span
                            className={
                              type === "linkedin" && charCount > 300
                                ? "text-amber-400 font-bold"
                                : "text-gray-500"
                            }
                          >
                            {charCount}
                            {type === "linkedin" ? " / 300" : ""} chars
                          </span>
                        </div>
                      </div>

                      {isTyping || !message ? (
                        <div className="p-6 min-h-[200px] text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
                          {typed}
                          {!message && !isGenerating && (
                            <span className="animate-ping text-purple-400">
                              |
                            </span>
                          )}
                        </div>
                      ) : (
                        <textarea
                          value={message}
                          onChange={(e) => {
                            setMessage(e.target.value);
                            setTyped(e.target.value);
                          }}
                          rows={9}
                          className="w-full p-6 bg-transparent text-sm text-gray-300 leading-relaxed outline-none resize-y scrollbar-thin"
                        />
                      )}
                    </div>

                    <div className="flex justify-between items-center pt-2">
                      <button
                        onClick={() => setStep(3)}
                        className="px-5 py-2.5 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition text-sm font-semibold flex items-center gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" /> Format & Tone
                      </button>

                      {message && (
                        <button
                          onClick={handleCopy}
                          className={`px-6 py-2.5 rounded-xl transition text-sm font-bold flex items-center gap-2 shadow-lg cursor-pointer ${
                            copied
                              ? "bg-emerald-600 text-white shadow-emerald-600/20"
                              : "bg-purple-600 text-white hover:bg-purple-500 shadow-purple-600/20"
                          }`}
                        >
                          {copied ? (
                            <>
                              <Check className="w-4 h-4" /> Copied Draft
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" /> Copy Script
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

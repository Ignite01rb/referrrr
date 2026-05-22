// src/pages/Register.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { Mail, Lock, User, ArrowRight, Loader2, CheckCircle2, Sparkles, Briefcase, MapPin, FileText } from "lucide-react";
import { FaLinkedin } from "react-icons/fa";
import { useGoogleLogin } from "@react-oauth/google";
import Logo from "../components/Logo";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [skills, setSkills] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [done, setDone] = useState(false);
  const { signUpWithEmail, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setError("");
    setLoading(true);
    const { error } = await signUpWithEmail(email, password);
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      const skillList = skills
        ? skills.split(",").map(s => s.trim()).filter(Boolean)
        : ["React", "Node.js", "Javascript"];
      const profileData = {
        name,
        role: role || "Software Engineer",
        location: location || "Remote",
        linkedin: linkedin || "",
        bio: `Hi, I am ${name}, a professional aligned for ${role || "Software Engineer"} roles.`,
        skills: skillList,
      };
      localStorage.setItem("userProfile", JSON.stringify(profileData));
      setDone(true);
      setLoading(false);
    }
  };

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError("");
      try {
        const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch Google profile");
        const googleUser = await res.json();
        
        const { error } = await signInWithGoogle(googleUser);
        if (error) {
          setError(error.message);
        } else {
          navigate("/dashboard");
        }
      } catch (err) {
        setError(err.message || "Google login failed");
      } finally {
        setGoogleLoading(false);
      }
    },
    onError: (error) => {
      setError("Google Login failed or was cancelled");
      setGoogleLoading(false);
    },
  });

  const handleGoogleClick = () => {
    const hasSupabase = import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (hasSupabase) {
      setGoogleLoading(true);
      setError("");
      signInWithGoogle().catch(err => {
        setError(err.message || "OAuth redirect failed");
        setGoogleLoading(false);
      });
    } else {
      loginWithGoogle();
    }
  };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthLabel = ["", "Weak", "Good", "Strong"];
  const strengthColor = ["", "bg-red-500 shadow-red-500/20", "bg-yellow-500 shadow-yellow-500/20", "bg-green-500 shadow-green-500/20"];

  if (done) {
    return (
      <div className="h-screen w-screen bg-[#030712] flex items-center justify-center text-white relative font-sans">
        <div className="absolute pointer-events-none w-[350px] h-[350px] bg-purple-600/10 blur-[120px] rounded-full animate-blob" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          className="text-center max-w-sm px-8 py-10 bg-white/5 border border-white/5 rounded-2xl backdrop-blur-md shadow-2xl relative"
        >
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-2xl font-bold mb-3">Check your email</h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-8">
            We sent a confirmation link to <span className="text-white font-semibold">{email}</span>. <br />
            Click it to activate your account, then sign in.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.01]"
          >
            Go to Sign In
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen grid md:grid-cols-2 bg-[#030712] text-white font-sans relative overflow-x-hidden">
      
      {/* BACKGROUND ACCENTS */}
      <div className="absolute pointer-events-none w-[400px] h-[400px] bg-purple-600/10 blur-[130px] rounded-full -top-10 -left-10 animate-blob" />
      <div className="absolute pointer-events-none w-[350px] h-[350px] bg-indigo-600/10 blur-[120px] rounded-full bottom-0 right-[40%] animate-blob" style={{ animationDelay: "3s" }} />

      {/* LEFT COLUMN - BRAND INTRO */}
      <div className="hidden md:flex flex-col justify-between p-16 relative border-r border-white/5 bg-gradient-to-br from-purple-950/10 to-transparent min-h-screen overflow-y-auto scrollbar-thin">
        
        {/* Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
          <Logo size={32} />
          <span className="text-xl font-bold tracking-tight text-white">Referrr</span>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: -30 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-md"
        >
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold mb-6">
            <Sparkles size={13} />
            <span>Smart Automation</span>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-6">
            Build your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-pink-400">referral network</span> <br />
            today ✨
          </h1>
          
          <p className="text-gray-400 leading-relaxed font-medium">
            Take full control of your recruitment outreach. Generate personalized drafts, track weekly milestones, and optimize templates.
          </p>

          <div className="mt-12 space-y-4">
            {[
              { step: "01", title: "Create your free account", desc: "No credit card or setup fees required" },
              { step: "02", title: "Find company contacts", desc: "Tailored searches filtered by roles" },
              { step: "03", title: "Monitor sent applications", desc: "Keep notes and timelines in one place" },
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="text-xs font-extrabold text-purple-400 bg-purple-500/10 border border-purple-500/25 px-2 py-0.5 rounded-md mt-0.5 shrink-0">
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 font-medium">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Footnote Stats Box */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.4 }}
          className="bg-white/5 border border-white/5 rounded-2xl p-4.5 max-w-[260px] backdrop-blur-md"
        >
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Average user response rate</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">41.2%</span>
            <span className="text-emerald-400 text-xs font-semibold flex items-center">↑ 2.5x standard</span>
          </div>
        </motion.div>
      </div>

      {/* RIGHT COLUMN - REGISTER FORM */}
      <div className="flex flex-col justify-center px-8 sm:px-16 lg:px-24 xl:px-32 relative py-12 min-h-screen overflow-y-auto scrollbar-thin">
        
        {/* Mobile Header */}
        <div className="md:hidden absolute top-8 left-8 flex items-center gap-2" onClick={() => navigate("/")}>
          <Logo size={32} />
          <span className="text-xl font-bold tracking-tight text-white">Referrr</span>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-[380px] mx-auto py-4"
        >
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Create Account</h2>
          <p className="text-gray-500 text-sm mb-6 font-medium">
            Already have an account?{" "}
            <span onClick={() => navigate("/login")} className="text-purple-400 cursor-pointer hover:text-purple-300 font-semibold transition-colors">
              Sign In
            </span>
          </p>

          {/* GOOGLE SIGN IN */}
          <button
            onClick={handleGoogleClick} 
            disabled={googleLoading || loading}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm py-3 rounded-xl mb-4 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 shadow-sm border border-gray-100"
          >
            {googleLoading ? (
              <Loader2 size={16} className="animate-spin text-gray-500" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908C16.658 14.013 17.64 11.705 17.64 9.2z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"/>
                <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.347 6.175 0 7.55 0 9s.348 2.825.957 4.039l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.166 6.656 3.58 9 3.58z"/>
              </svg>
            )}
            <span>{googleLoading ? "Connecting to Google..." : "Continue with Google"}</span>
          </button>

          <div className="flex items-center gap-3.5 mb-4">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-gray-600 text-[10px] font-bold uppercase tracking-wider">or sign up with email</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>

          {/* REGISTER FORM */}
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="relative">
              <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="text" 
                placeholder="Full name" 
                value={name} 
                onChange={e => setName(e.target.value)} 
                required
                className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
              />
            </div>
            
            <div className="relative">
              <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="email" 
                placeholder="Email address" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required
                className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
              />
            </div>

            {/* Target Role & Location Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <Briefcase size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="text" 
                  placeholder="Target Role" 
                  value={role} 
                  onChange={e => setRole(e.target.value)} 
                  required
                  className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                />
              </div>
              
              <div className="relative">
                <MapPin size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="text" 
                  placeholder="Location" 
                  value={location} 
                  onChange={e => setLocation(e.target.value)} 
                  required
                  className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                />
              </div>
            </div>

            {/* LinkedIn URL */}
            <div className="relative">
              <FaLinkedin size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="text" 
                placeholder="LinkedIn Profile URL" 
                value={linkedin} 
                onChange={e => setLinkedin(e.target.value)} 
                className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
              />
            </div>

            {/* Top Skills */}
            <div className="relative">
              <FileText size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
              <input 
                type="text" 
                placeholder="Top Skills (comma-separated, e.g. React, Node)" 
                value={skills} 
                onChange={e => setSkills(e.target.value)} 
                className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
              />
            </div>
            
            <div>
              <div className="relative">
                <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="password" 
                  placeholder="Password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required
                  className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                />
              </div>

              {/* Password strength indicators */}
              {password.length > 0 && (
                <div className="flex items-center gap-2 mt-2.5 px-1">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? strengthColor[strength] : "bg-white/10"}`} />
                    ))}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${strength === 1 ? "text-red-400" : strength === 2 ? "text-yellow-400" : "text-emerald-400"}`}>
                    {strengthLabel[strength]}
                  </span>
                </div>
              )}
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-xs font-semibold flex items-center gap-2.5"
                >
                  <span>⚠️</span>
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={loading || googleLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3.5 rounded-xl font-bold text-sm shadow-md shadow-purple-500/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin text-white" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>

            <p className="text-center text-[10px] text-gray-600 leading-relaxed font-semibold">
              By creating an account, you agree to Referrr's <br />
              <span className="text-gray-500 cursor-pointer hover:text-white transition-colors">Terms of Service</span> and <span className="text-gray-500 cursor-pointer hover:text-white transition-colors">Privacy Policy</span>.
            </p>
          </form>
        </motion.div>
      </div>

    </div>
  );
}
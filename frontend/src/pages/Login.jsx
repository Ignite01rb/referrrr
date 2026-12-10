// src/pages/Login.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { Mail, Lock, ArrowRight, Loader2, Sparkles, UserCheck } from "lucide-react";
import { useGoogleAuth } from "../hooks/useGoogleAuth";
import Logo from "../components/Logo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false);
  const {
    signInWithEmail,
    signInAsTestUser,
    user,
    sendPasswordReset,
    isSupabaseConfigured,
  } = useAuth();
  const { googleLoading, handleGoogleClick } = useGoogleAuth(setError);
  const navigate = useNavigate();

  const handleTestLogin = async () => {
    setError("");
    setEmail("demo@referrr.app");
    setPassword("demo1234");
    setLoading(true);
    const { error } = await signInAsTestUser();
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await sendPasswordReset(resetEmail);
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setResetSent(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await signInWithEmail(email, password);
    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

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
            <span>Outreach Elevated</span>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-6">
            Land your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-pink-400">dream job</span> <br />
            faster than ever 🚀
          </h1>
          
          <p className="text-gray-400 leading-relaxed font-medium">
            Join thousands of professionals using AI-customized messaging to turn cold invites into warm internal job referrals.
          </p>

          <div className="mt-12 space-y-4">
            {[
              { icon: "🎯", text: "Organize referrals on a classy Kanban board" },
              { icon: "📋", text: "Match resumes directly with job requirements" },
              { icon: "⚡", text: "Evaluate message conversion scoring instantly" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-sm text-gray-400 font-medium">
                <span className="text-lg">{item.icon}</span>
                <span>{item.text}</span>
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
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Total user interviews logged</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">4,829</span>
            <span className="text-emerald-400 text-xs font-semibold flex items-center">↑ 18.5%</span>
          </div>
        </motion.div>
      </div>

      {/* RIGHT COLUMN - AUTH FORM */}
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
          className="w-full max-w-[380px] mx-auto"
        >
          {isForgotPassword ? (
            <>
              <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Reset Password</h2>
              {resetSent ? (
                <div className="space-y-6 mt-4">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-5 text-emerald-400 text-sm font-medium leading-relaxed">
                    <p className="font-bold mb-1 text-base flex items-center gap-2">📩 Link sent!</p>
                    <p className="text-xs text-gray-400">
                      We've sent a password reset link to <span className="text-white font-semibold">{resetEmail}</span>.
                    </p>
                    {!isSupabaseConfigured && (
                      <div className="mt-3 border-t border-purple-500/10 pt-2 space-y-2">
                        <p className="text-[11px] text-purple-300 font-medium">
                          *Running in local fallback mode. Click below to set a new password directly.*
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate("/reset-password")}
                          className="text-xs font-bold text-purple-400 hover:text-purple-300 underline"
                        >
                          Open Reset Password Page →
                        </button>
                      </div>
                    )}
                  </div>
                  
                  <button 
                    onClick={() => {
                      setIsForgotPassword(false);
                      setResetSent(false);
                      setResetEmail("");
                      setError("");
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3.5 rounded-xl font-bold text-sm shadow-md shadow-purple-500/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <span>Back to Sign In</span>
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-gray-500 text-sm mb-8 font-medium">
                    Enter your email to receive a password reset link.
                  </p>

                  <form onSubmit={handleResetPassword} className="space-y-4">
                    <div className="relative">
                      <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input 
                        type="email" 
                        placeholder="Email address" 
                        value={resetEmail} 
                        onChange={e => setResetEmail(e.target.value)} 
                        required
                        className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                      />
                    </div>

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
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3.5 rounded-xl font-bold text-sm shadow-md shadow-purple-500/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
                    >
                      {loading ? (
                        <Loader2 size={16} className="animate-spin text-white" />
                      ) : (
                        <>
                          <span>Send Reset Link</span>
                          <ArrowRight size={15} />
                        </>
                      )}
                    </button>

                    <p className="text-center text-xs mt-6">
                      <span 
                        onClick={() => {
                          setIsForgotPassword(false);
                          setError("");
                        }}
                        className="text-purple-400 cursor-pointer hover:text-purple-300 font-semibold transition-colors"
                      >
                        Back to Sign In
                      </span>
                    </p>
                  </form>
                </>
              )}
            </>
          ) : (
            <>
              <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Sign In</h2>
              <p className="text-gray-500 text-sm mb-8 font-medium">
                New to Referrr?{" "}
                <span onClick={() => navigate("/register")} className="text-purple-400 cursor-pointer hover:text-purple-300 font-semibold transition-colors">
                  Create an account free
                </span>
              </p>

              {/* GOOGLE SIGN IN */}
              <button
                onClick={handleGoogleClick} 
                disabled={googleLoading || loading}
                className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-800 font-semibold text-sm py-3.5 rounded-xl mb-6 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-70 shadow-sm border border-gray-100"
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

              <div className="flex items-center gap-3.5 mb-6">
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-gray-600 text-xs font-semibold uppercase tracking-wider">or email access</span>
                <div className="flex-1 h-px bg-white/5" />
              </div>

              {/* EMAIL FORM */}
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="relative">
                  <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="email" 
                    placeholder="Email address" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    required
                    className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                  />
                </div>
                
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="password" 
                    placeholder="Password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required
                    className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                  />
                </div>
                
                <div className="flex justify-end">
                  <span 
                    onClick={() => {
                      setIsForgotPassword(true);
                      setError("");
                    }} 
                    className="text-xs text-gray-500 hover:text-purple-400 cursor-pointer transition-colors font-medium"
                  >
                    Forgot password?
                  </span>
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
                      <span>Sign In</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>

              {/* TEST USER CREDENTIAL */}
              <div className="mt-5 p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-400 font-bold uppercase tracking-wider">
                    Test User
                  </span>
                  <span className="text-gray-500 font-mono">
                    demo@referrr.app / demo1234
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleTestLogin}
                  disabled={loading || googleLoading}
                  className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-purple-300 hover:text-white py-2.5 rounded-lg font-semibold text-xs transition-all cursor-pointer disabled:opacity-60"
                >
                  <UserCheck size={14} />
                  <span>Auto Sign In as Test User</span>
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>

    </div>
  );
}
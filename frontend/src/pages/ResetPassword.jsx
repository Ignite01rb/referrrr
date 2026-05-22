// src/pages/ResetPassword.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { Lock, ArrowRight, Loader2, Sparkles, Check } from "lucide-react";
import Logo from "../components/Logo";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await updatePassword(password);
      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
        // Automatically redirect to login page after a brief delay
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex flex-col justify-center items-center bg-[#030712] text-white font-sans relative overflow-hidden px-6">
      
      {/* BACKGROUND ACCENTS */}
      <div className="absolute pointer-events-none w-[400px] h-[400px] bg-purple-600/10 blur-[130px] rounded-full -top-10 -left-10 animate-blob" />
      <div className="absolute pointer-events-none w-[350px] h-[350px] bg-indigo-600/10 blur-[120px] rounded-full -bottom-10 -right-10 animate-blob" style={{ animationDelay: "3s" }} />

      <motion.div 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-[420px] bg-white/5 border border-white/5 rounded-3xl p-8 sm:p-10 backdrop-blur-xl shadow-2xl relative z-10"
      >
        {/* Header Logo & Title */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 cursor-pointer mb-4" onClick={() => navigate("/")}>
            <Logo size={40} />
            <span className="text-2xl font-bold tracking-tight text-white">Referrr</span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] font-semibold mb-3">
            <Sparkles size={12} />
            <span>Secure Password Recovery</span>
          </div>
          <h2 className="text-2xl font-bold text-white text-center">Create New Password</h2>
          <p className="text-gray-500 text-xs text-center mt-1.5 max-w-[280px]">
            Please enter your new password below. Ensure it is at least 6 characters long.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {success ? (
            <motion.div 
              key="success-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 text-center"
            >
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto text-emerald-400">
                <Check size={32} />
              </div>
              
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-4 text-emerald-400 text-sm font-medium leading-relaxed">
                <p className="font-bold mb-1 text-base">Password Updated!</p>
                <p className="text-xs text-gray-400">
                  Your password has been changed successfully. Redirecting you to the sign-in page in a few seconds...
                </p>
              </div>

              <button 
                onClick={() => navigate("/login")}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3.5 rounded-xl font-bold text-sm shadow-md shadow-purple-500/10 transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>Back to Sign In Now</span>
                <ArrowRight size={15} />
              </button>
            </motion.div>
          ) : (
            <motion.form 
              key="form-state"
              onSubmit={handleReset} 
              className="space-y-5"
            >
              {/* Password field */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">New Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="password" 
                    placeholder="Min. 6 characters" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required
                    className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                  />
                </div>
              </div>

              {/* Confirm Password field */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Confirm Password</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input 
                    type="password" 
                    placeholder="Re-enter password" 
                    value={confirmPassword} 
                    onChange={e => setConfirmPassword(e.target.value)} 
                    required
                    className="w-full bg-black/40 border border-white/5 hover:border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all text-white placeholder:text-gray-600" 
                  />
                </div>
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

              {/* Submit button */}
              <button 
                type="submit" 
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 py-3.5 rounded-xl font-bold text-sm shadow-md shadow-purple-500/10 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 mt-2"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin text-white" />
                ) : (
                  <>
                    <span>Update Password</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>

              <div className="text-center text-xs mt-4">
                <span 
                  onClick={() => navigate("/login")}
                  className="text-purple-400 cursor-pointer hover:text-purple-300 font-semibold transition-colors"
                >
                  Back to Sign In
                </span>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

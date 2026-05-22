// src/pages/Landing.jsx
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Typewriter } from "react-simple-typewriter";
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { Sparkles, Send, Award, ArrowRight, Star, ChevronRight } from "lucide-react";
import Logo from "../components/Logo";

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const handleGetStarted = () => {
    if (user) {
      navigate("/dashboard");
    } else {
      navigate("/login");
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } }
  };

  return (
    <div className="bg-[#030712] text-white overflow-x-hidden min-h-screen relative font-sans">
      
      {/* BACKGROUND ACCENT GLOWS */}
      <div className="absolute pointer-events-none w-[500px] h-[500px] bg-purple-600/10 blur-[130px] rounded-full top-[-10%] left-[-10%] animate-blob" />
      <div className="absolute pointer-events-none w-[500px] h-[500px] bg-indigo-600/10 blur-[130px] rounded-full bottom-[10%] right-[-10%] animate-blob" style={{ animationDelay: "4s" }} />

      {/* NAVBAR */}
      <motion.nav 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className={`fixed w-full z-50 px-8 py-4.5 flex justify-between items-center mt-6 transition-all duration-300 ${
          scrolled
            ? "bg-[#030712]/80 backdrop-blur-xl border-b border-white/5 shadow-lg"
            : "bg-transparent"
        }`}
      >
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <Logo size={32} />
          <span className="text-xl font-bold tracking-tight text-white">Referrr</span>
        </div>

        <div className="hidden md:flex gap-8 text-sm font-medium text-gray-400">
          <button onClick={() => scrollTo("features")} className="hover:text-purple-400 transition-colors">Features</button>
          <button onClick={() => scrollTo("how")} className="hover:text-purple-400 transition-colors">How It Works</button>
          <button onClick={() => scrollTo("reviews")} className="hover:text-purple-400 transition-colors">Testimonials</button>
        </div>

        <button
          onClick={handleGetStarted}
          className="px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl font-semibold text-sm hover:scale-[1.03] transition-all shadow-md shadow-purple-500/15 flex items-center gap-1.5"
        >
          <span>Get Started</span>
          <ChevronRight size={14} />
        </button>
      </motion.nav>

      {/* HERO SECTION */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center px-6 pt-24 relative select-none">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-3xl flex flex-col items-center"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="mb-6 text-xs font-semibold bg-purple-500/10 border border-purple-500/30 text-purple-300 px-4 py-1.5 rounded-full uppercase tracking-widest shadow-inner"
          >
            🚀 AI-Powered Referral Engine
          </motion.div>

          {/* Heading */}
          <motion.h1 
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6 leading-tight min-h-[140px] md:min-h-[160px]"
          >
            The Classiest Way to <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-pink-400">
              <Typewriter
                words={[
                  "Crack Referrals 🚀",
                  "Get More Replies 💬",
                  "Stand Out Instantly ⚡",
                ]}
                loop
                cursor
                cursorStyle="_"
                typeSpeed={70}
                deleteSpeed={55}
                delaySpeed={1800}
              />
            </span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-gray-400 text-base sm:text-lg max-w-xl mb-9 leading-relaxed font-medium"
          >
            Tailor resumes, generate highly convincing cold messages in seconds, and track every application status on a gorgeous layout.
          </motion.p>

          {/* Buttons */}
          <motion.div 
            variants={itemVariants}
            className="flex gap-4 mb-14"
          >
            <button
              onClick={handleGetStarted}
              className="bg-white hover:bg-gray-100 text-gray-900 font-bold px-7 py-3.5 rounded-xl transition-all hover:scale-[1.03] shadow-lg shadow-white/5 flex items-center gap-2"
            >
              <span>Get Started Free</span>
              <ArrowRight size={16} />
            </button>

            <button
              onClick={() => scrollTo("features")}
              className="bg-white/5 border border-white/10 hover:bg-white/10 px-7 py-3.5 rounded-xl font-bold transition-all hover:scale-[1.03]"
            >
              Explore Features
            </button>
          </motion.div>

          {/* Stats Grid */}
          <motion.div 
            variants={itemVariants}
            className="grid grid-cols-3 gap-8 sm:gap-14 border-t border-white/5 pt-10 text-gray-400 max-w-lg w-full"
          >
            {[
              { value: "10K+", label: "Messages Sent" },
              { value: "3.2x", label: "Reply Rates" },
              { value: "500+", label: "Hired Users" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <h4 className="text-2xl font-bold text-white mb-1 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">{stat.value}</h4>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 px-8 max-w-6xl mx-auto border-t border-white/5 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">Supercharge Your Outreach</h2>
          <p className="text-gray-400 max-w-md mx-auto text-sm sm:text-base font-medium">Equipped with standard automated tools designed to turn rejection into referrals.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "AI Message Generator",
              icon: <Sparkles className="text-purple-400" size={24} />,
              desc: "Extract details directly from resumes and generate natural, highly customized outreach texts automatically.",
              accent: "group-hover:border-purple-500/30"
            },
            {
              title: "30+ Built-in Templates",
              icon: <Send className="text-indigo-400" size={24} />,
              desc: "Quickly browse and copy professional outreach templates for LinkedIn, cold emails, HR managers, and follow-ups.",
              accent: "group-hover:border-indigo-500/30"
            },
            {
              title: "Referral & Goal Tracker",
              icon: <Award className="text-pink-400" size={24} />,
              desc: "Log details in a clean Kanban board or table view. Track statistics and check off weekly targets with style.",
              accent: "group-hover:border-pink-500/30"
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              whileHover={{ y: -8, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 150, damping: 18 }}
              className={`bg-white/5 border border-white/5 p-8 rounded-2xl transition-all duration-300 relative group overflow-hidden flex flex-col justify-between min-h-[220px] ${feature.accent}`}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl translate-x-12 -translate-y-12 pointer-events-none group-hover:bg-purple-500/10 transition-all duration-500" />
              <div>
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6 border border-white/5">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed font-medium">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how" className="py-24 bg-white/[0.01] border-t border-b border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">How it Works</h2>
            <p className="text-gray-400 max-w-sm mx-auto text-sm font-medium">Simple 3-step sequence to secure interview referrals.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {[
              { num: "01", step: "Upload Details", details: "Submit your PDF resume. Our AI extracts your core skills and suggests matches automatically." },
              { num: "02", step: "Generate Message", details: "Select from referral or HR templates, and generate customized texts using AI configurations." },
              { num: "03", step: "Send & Track", details: "Copy the filled templates to LinkedIn/Email, track progress on the tracker dashboard, and hit weekly goals." }
            ].map((step, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="text-center flex flex-col items-center relative group"
              >
                <div className="text-6xl font-extrabold mb-4 bg-gradient-to-b from-purple-500/20 to-transparent bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{step.step}</h3>
                <p className="text-sm text-gray-400 leading-relaxed max-w-xs font-medium">{step.details}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS SECTION */}
      <section id="reviews" className="py-24 px-8 max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">What Our Users Say</h2>
          <p className="text-gray-400 max-w-md mx-auto text-sm font-medium">Successful professionals who landed referrals using our app.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            { quote: "Got 3 referrals in Swiggy & Uber in just 2 days. The AI outreach messages sound so human!", author: "Sanjay Kumar", title: "SDE-1 at Swiggy", stars: 5 },
            { quote: "Templates database is gold. I copied the LinkedIn cold outreach formats and my response rate went up to 40%!", author: "Aditi Roy", title: "Data Analyst at Razorpay", stars: 5 },
            { quote: "Finally an outreach tool that focus on clean design. Tracker and checklist helps me keep resume changes tidy.", author: "Raaghav Sharma", title: "Frontend Eng at Groww", stars: 5 }
          ].map((review, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.02 }}
              className="bg-white/5 border border-white/5 p-7 rounded-2xl flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-1.5 mb-4.5">
                  {[...Array(review.stars)].map((_, s) => (
                    <Star key={s} size={15} fill="#a78bfa" className="text-purple-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-300 italic leading-relaxed mb-6 font-medium">"{review.quote}"</p>
              </div>
              <div className="border-t border-white/5 pt-4">
                <h4 className="text-sm font-bold text-white">{review.author}</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">{review.title}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="py-24 text-center px-6 border-t border-white/5 relative overflow-hidden z-10">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-purple-600/10 blur-[100px] rounded-full pointer-events-none -z-10" />
        
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            Land Referrals 3x Faster
          </h2>
          <p className="text-gray-400 text-sm sm:text-base max-w-sm mx-auto mb-9 leading-relaxed font-medium">
            Stop pasting generic cold templates. Generate targeted pitches and start getting positive responses.
          </p>
          <button
            onClick={handleGetStarted}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold px-8 py-3.5 rounded-xl hover:scale-105 shadow-md shadow-purple-500/20 transition-all flex items-center gap-2 mx-auto"
          >
            <span>Get Started For Free</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
      
    </div>
  );
}
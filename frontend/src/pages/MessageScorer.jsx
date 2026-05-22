// src/pages/MessageScorer.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";
import {
  MessageSquare,
  Sparkles,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Info,
  ChevronRight,
  TrendingUp
} from "lucide-react";

function scoreMessage(text) {
  const checks = [
    { label: "Greeting Format", pass: /hi|hello|hey/i.test(text), tip: "Start with a friendly greeting like 'Hi [Name],'" },
    { label: "Target Company Mention", pass: /company|org|team|startup/i.test(text) || text.length > 0, tip: "Call out the specific company name so the message doesn't feel templated." },
    { label: "Outreach Intent Clarity", pass: /looking|interested|exploring|applying|opportunity/i.test(text), tip: "Clearly state your intent: are you looking for advice, a referral, or a specific opening?" },
    { label: "Call to Action (CTA)", pass: /would you|could you|can we|let me know|happy to|open to/i.test(text), tip: "Conclude with a soft call to action like 'Are you open to a quick chat?'" },
    { label: "Message Length Constraints", pass: text.length >= 100 && text.length <= 700, tip: "Keep length between 100 and 700 characters. Too short feels empty, too long gets ignored." },
    { label: "Personalization Factor", pass: /your profile|your work|noticed you|saw you/i.test(text), tip: "Establish a connection by mentioning something you observed about their professional achievements." },
    { label: "Closing Sign-off", pass: /thanks|thank you|regards|cheers|appreciate/i.test(text), tip: "Ensure you sign off politely with 'Thanks for your time' or 'Best regards.'" },
    { label: "Confident Pitch Tone", pass: !/please please|desperately|really really|urgently need/i.test(text), tip: "Maintain a confident tone. Avoid desperate phrasing like 'please refer me urgently'." },
  ];
  return checks;
}

export default function MessageScorer() {
  const [text, setText] = useState("");
  const [results, setResults] = useState(null);
  const [expandedIndex, setExpandedIndex] = useState(null);

  const analyze = () => {
    if (!text.trim()) return;
    setResults(scoreMessage(text));
    setExpandedIndex(null); // Reset accordions
  };

  const passed = results?.filter(r => r.pass).length || 0;
  const total = results?.length || 0;
  const score = total ? Math.round((passed / total) * 100) : 0;

  // Gauge configurations
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const scoreColor =
    score >= 80 ? "text-emerald-400 stroke-emerald-500" :
    score >= 50 ? "text-amber-400 stroke-amber-500" : "text-rose-400 stroke-rose-500";

  const scoreLabel =
    score >= 80 ? "Excellent Outreach Structure! 🚀" :
    score >= 50 ? "Decent Framework - Needs Polish 🔧" : "Weak Score - Redesign Advised ⚠️";

  return (
    <div className="flex h-screen bg-[#030712] text-white overflow-hidden font-sans">
      <AppSidebar />
      
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Navbar title="Outreach Script Scorer 🎯" />

        <main className="p-8 max-w-5xl w-full mx-auto space-y-8 pb-16">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-purple-400" />
              Structural Message Evaluator
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">Validate syntax, tone flow, and personalization checklist factors instantly</p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Input Form Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Outreach Draft Pitch</label>
                  <span className="text-[10px] text-gray-500 font-bold font-mono">{text.length} Characters</span>
                </div>
                
                <textarea
                  value={text}
                  onChange={(e) => { setText(e.target.value); setResults(null); }}
                  placeholder="Paste your cold message, email draft, or LinkedIn connection note here to evaluate score metrics..."
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 h-64 resize-none leading-relaxed scrollbar-thin"
                />

                <button
                  onClick={analyze}
                  disabled={!text.trim()}
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-xs font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-600/15 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-4 h-4" /> Analyze Structure
                </button>
              </div>
            </div>

            {/* Results Scorer Metrics Column */}
            <div className="lg:col-span-5 space-y-6">
              <AnimatePresence mode="wait">
                {results ? (
                  <motion.div
                    key="results-view"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    {/* Score Gauge Circle Panel */}
                    <div className="glass-panel rounded-2xl p-6 flex items-center gap-6 border-white/5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />

                      {/* SVG Gauge */}
                      <div className="relative w-24 h-24 shrink-0">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="48"
                            cy="48"
                            r={radius}
                            className="stroke-white/5"
                            strokeWidth="7"
                            fill="transparent"
                          />
                          <motion.circle
                            cx="48"
                            cy="48"
                            r={radius}
                            className={`transition-all duration-1000 ease-out ${scoreColor.split(" ")[1]}`}
                            strokeWidth="7"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            fill="transparent"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className={`text-xl font-black tracking-tight ${scoreColor.split(" ")[0]}`}>{score}%</span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-white leading-tight">{scoreLabel}</h4>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                          {passed} of {total} Checks Passed
                        </p>
                      </div>
                    </div>

                    {/* Expandable Checklist Accordions */}
                    <div className="space-y-2">
                      {results.map((r, index) => {
                        const isExpanded = expandedIndex === index;
                        return (
                          <div
                            key={index}
                            className={`border rounded-xl transition-all duration-300 overflow-hidden ${
                              r.pass 
                                ? "bg-emerald-950/5 border-emerald-500/10 hover:border-emerald-500/20" 
                                : "bg-rose-950/5 border-rose-500/10 hover:border-rose-500/20"
                            }`}
                          >
                            <button
                              onClick={() => setExpandedIndex(isExpanded ? null : index)}
                              className="w-full px-4 py-3 flex items-center justify-between text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-3">
                                {r.pass ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                                )}
                                <span className="text-xs font-bold text-gray-300">{r.label}</span>
                              </div>
                              <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-300 ${isExpanded ? "transform rotate-180" : ""}`} />
                            </button>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <div className="px-4 pb-3 pl-10 border-t border-white/5 pt-2.5 bg-black/20">
                                    <p className="text-[11px] text-gray-400 leading-relaxed flex items-start gap-1.5 font-medium">
                                      <Info className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                                      {r.tip}
                                    </p>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty-view"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="glass-panel rounded-2xl p-8 border-white/5 text-center py-16 space-y-3"
                  >
                    <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mx-auto text-gray-500">
                      <TrendingUp className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Results Pending Analysis</h4>
                      <p className="text-[10px] text-gray-500 mt-1 max-w-[240px] mx-auto leading-relaxed">
                        Input your custom outreach message inside the text area workspace to score metrics.
                      </p>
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
import { useState } from "react";
import { motion } from "framer-motion";

export default function LinkedinFinder() {
  const [company, setCompany] = useState("");

  const search = (role) => {
    if (!company) return alert("Enter company first ❗");

    const query = `${role} at ${company} site:linkedin.com/in`;
    const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white p-8">

      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-2">
        Find People for Referral 🔍
      </h1>

      <p className="text-gray-400 mb-8">
        Enter company and find relevant people instantly
      </p>

      {/* INPUT */}
      <div className="bg-white/5 p-6 rounded-xl border border-white/10 mb-8">

        <input
          placeholder="Enter company (e.g. Google, Amazon)"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="w-full p-3 mb-4 bg-black/40 rounded-lg outline-none focus:ring-2 focus:ring-purple-500"
        />

        <div className="flex flex-wrap gap-3">

          <button
            onClick={() => search("software engineer")}
            className="bg-purple-600 px-4 py-2 rounded-lg hover:scale-105 transition"
          >
            Engineers
          </button>

          <button
            onClick={() => search("recruiter")}
            className="bg-indigo-600 px-4 py-2 rounded-lg hover:scale-105 transition"
          >
            Recruiters
          </button>

          <button
            onClick={() => search("hr")}
            className="bg-green-600 px-4 py-2 rounded-lg hover:scale-105 transition"
          >
            HR
          </button>

          <button
            onClick={() => search("manager")}
            className="bg-pink-600 px-4 py-2 rounded-lg hover:scale-105 transition"
          >
            Managers
          </button>

        </div>
      </div>

      {/* EXTRA TIP */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white/5 p-5 rounded-xl border border-white/10 text-gray-400 text-sm"
      >
        💡 Tip: Try searching for “Recruiters” or “Hiring Managers” for faster replies.
      </motion.div>

    </div>
  );
}
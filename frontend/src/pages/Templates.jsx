import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy } from "lucide-react";
import AppSidebar from "../components/AppSidebar";

const templates = [
  // ================= REFERRAL (7) =================
  {
    id: 101,
    type: "referral",
    title: "Referral – Crisp Professional",
    message: `Hi,

I hope you're doing well. I came across the {role} opportunity at {company} and it strongly aligns with my interests.

I’ve been consistently building projects and sharpening problem-solving skills with a focus on clean, scalable code.

If you feel my profile could be a good fit, I would really appreciate a referral or any guidance.

Thanks for your time!

Best regards,  
Raaghav`
  },
  {
    id: 102,
    type: "referral",
    title: "Referral – Impact Focused",
    message: `Hi,

While exploring roles at {company}, the {role} position stood out due to the impact your team creates.

My recent work has focused on building practical solutions and improving performance through structured thinking.

A referral or any pointers would mean a lot. Thank you for considering!

Best,  
Raaghav`
  },
  {
    id: 103,
    type: "referral",
    title: "Referral – With Achievements",
    message: `Hi,

I found the {role} opening at {company} and wanted to reach out.

Recently, I’ve worked on projects involving real-world problem solving and optimized implementations. I enjoy breaking problems down and iterating on better solutions.

If possible, I’d be grateful for a referral.

Appreciate your time!

Best regards,  
Raaghav`
  },
  {
    id: 104,
    type: "referral",
    title: "Referral – Learning Driven",
    message: `Hi,

I’m exploring the {role} role at {company}. Your team’s work really excites me.

My focus has been on continuous learning, building projects, and improving code quality.

Would appreciate any guidance or a referral if you feel it fits.

Thank you!  
Raaghav`
  },
  {
    id: 105,
    type: "referral",
    title: "Referral – Direct & Polite",
    message: `Hi,

I’m interested in the {role} position at {company}.

I’ve been consistently working on my skills through hands-on projects and problem solving.

If you’re comfortable, I’d truly appreciate a referral.

Thanks a lot!  
Raaghav`
  },
  {
    id: 106,
    type: "referral",
    title: "Referral – Enthusiastic",
    message: `Hi,

The {role} role at {company} caught my attention and I’m excited about the opportunity.

I enjoy solving challenging problems and continuously improving my approach.

A referral would really help—thanks for considering!

Best,  
Raaghav`
  },
  {
    id: 107,
    type: "referral",
    title: "Referral – Strong Close",
    message: `Hi,

I came across the {role} opportunity at {company}.

I’ve been building practical projects and focusing on writing efficient, scalable solutions.

Would appreciate your support with a referral.

Looking forward to your response!

Raaghav`
  },

  // ================= COLD EMAIL (7) =================
  {
    id: 201,
    type: "cold",
    title: "Cold – Formal Application",
    message: `Subject: Application for {role} at {company}

Hi,

I’m reaching out regarding the {role} position at {company}.

I’ve been developing my skills through projects and problem solving, with a focus on clean and efficient solutions.

I’d love to contribute and grow with your team.

Looking forward to hearing from you.

Best regards,  
Raaghav`
  },
  {
    id: 202,
    type: "cold",
    title: "Cold – Short & Direct",
    message: `Subject: {role} Opportunity

Hi,

I’m interested in the {role} role at {company}. I’ve been actively working on building projects and strengthening my fundamentals.

Would love to connect and explore opportunities.

Thanks!  
Raaghav`
  },
  {
    id: 203,
    type: "cold",
    title: "Cold – Skills Highlight",
    message: `Subject: Application for {role}

Hi,

I’m applying for the {role} position at {company}. My recent work includes building real-world applications and improving performance.

Excited to contribute and learn.

Regards,  
Raaghav`
  },
  {
    id: 204,
    type: "cold",
    title: "Cold – Enthusiastic",
    message: `Subject: Excited about {role} at {company}

Hi,

The {role} opportunity at {company} really excites me. I’ve been building projects and improving problem-solving skills consistently.

Would love to discuss further!

Best,  
Raaghav`
  },
  {
    id: 205,
    type: "cold",
    title: "Cold – Value Driven",
    message: `Subject: Contribution to {company}

Hi,

I’m interested in contributing as a {role} at {company}. My work focuses on efficient solutions and continuous improvement.

Looking forward to connecting.

Raaghav`
  },
  {
    id: 206,
    type: "cold",
    title: "Cold – Friendly",
    message: `Subject: Quick Connect

Hi,

Hope you're doing well. I’m exploring {role} roles at {company} and would love to connect.

Thanks!  
Raaghav`
  },
  {
    id: 207,
    type: "cold",
    title: "Cold – Professional Long",
    message: `Subject: Application for {role}

Hi,

I’m writing to express my interest in the {role} role at {company}. My focus has been on building projects and improving structured problem-solving.

I’d be excited to contribute and grow within your team.

Thank you for your time.

Best regards,  
Raaghav`
  },

  // ================= LINKEDIN (6) =================
  {
    id: 301,
    type: "linkedin",
    title: "LinkedIn – Short Connect",
    message: `Hi,

I came across your profile while exploring {role} roles at {company}.

Would love to connect and learn from your experience!`
  },
  {
    id: 302,
    type: "linkedin",
    title: "LinkedIn – Friendly",
    message: `Hi,

Your work at {company} looks really interesting. I’m exploring {role} opportunities and would love to connect.`
  },
  {
    id: 303,
    type: "linkedin",
    title: "LinkedIn – Curious",
    message: `Hi,

I’m curious about your journey at {company}. I’m currently aiming for a {role} position and would love to learn from you.`
  },
  {
    id: 304,
    type: "linkedin",
    title: "LinkedIn – Minimal",
    message: `Hi,

Exploring {role} roles at {company}. Let’s connect!`
  },
  {
    id: 305,
    type: "linkedin",
    title: "LinkedIn – Insightful",
    message: `Hi,

Your experience at {company} is inspiring. I’d love to connect and gain insights into the {role} path.`
  },
  {
    id: 306,
    type: "linkedin",
    title: "LinkedIn – Professional",
    message: `Hi,

I’m exploring opportunities at {company} for {role}. It would be great to connect and learn from your experience.`
  },

  // ================= FOLLOW UP (5) =================
  {
    id: 401,
    type: "followup",
    title: "Follow-up – Gentle",
    message: `Hi,

Just following up on my previous message regarding the {role} role at {company}.

Would really appreciate any update.

Thanks!`
  },
  {
    id: 402,
    type: "followup",
    title: "Follow-up – Polite",
    message: `Hi,

I wanted to check in again about the {role} opportunity at {company}.

Looking forward to your response.`
  },
  {
    id: 403,
    type: "followup",
    title: "Follow-up – Short",
    message: `Hi,

Just a quick follow-up regarding my earlier message on {role} at {company}.

Thanks!`
  },
  {
    id: 404,
    type: "followup",
    title: "Follow-up – Friendly",
    message: `Hi,

Hope you're doing well. Just checking in on my previous message about the {role} role.

Appreciate your time!`
  },
  {
    id: 405,
    type: "followup",
    title: "Follow-up – Direct",
    message: `Hi,

Following up regarding the {role} role at {company}. Would love any update.

Thanks!`
  },

  // ================= HR (5) =================
  {
    id: 501,
    type: "hr",
    title: "HR – General Inquiry",
    message: `Hi,

I’m exploring opportunities for {role} at {company}. Could you please guide me regarding relevant openings?

Thanks!`
  },
  {
    id: 502,
    type: "hr",
    title: "HR – Formal",
    message: `Hi,

I’m interested in opportunities at {company} for the {role} position. Would appreciate your guidance.

Best regards,  
Raaghav`
  },
  {
    id: 503,
    type: "hr",
    title: "HR – Friendly",
    message: `Hi,

I hope you're doing well. I’m exploring {role} roles at {company} and would love your guidance.

Thanks!`
  },
  {
    id: 504,
    type: "hr",
    title: "HR – Direct",
    message: `Hi,

Could you please let me know about openings for {role} at {company}?

Thanks!`
  },
  {
    id: 505,
    type: "hr",
    title: "HR – Detailed",
    message: `Hi,

I’m reaching out regarding potential opportunities for {role} at {company}. My focus has been on building projects and improving problem-solving skills.

Would appreciate any guidance.

Best,  
Raaghav`
  }
];



export default function Templates() {
  const navigate = useNavigate();
  const [type, setType] = useState("all");

  // 🔥 STATIC FILL
  const fillTemplate = (msg) => {
    return msg
      .replaceAll("{name}", "Your Name")
      .replaceAll("{company}", "Company Name")
      .replaceAll("{role}", "Role");
  };

  const copy = (msg) => {
    navigator.clipboard.writeText(fillTemplate(msg));
    alert("Copied ✅");
  };

  const filtered =
    type === "all"
      ? templates
      : templates.filter((t) => t.type === type);

  return (
    <div className="flex min-h-screen bg-[#020617] text-white">

      {/* SIDEBAR */}
      <AppSidebar/>

      {/* MAIN */}
      <div className="flex-1 p-8">

        <h2 className="text-3xl font-bold mb-6">
          Templates 📄
        </h2>

        {/* FILTER */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {["all", "referral", "cold", "linkedin", "followup", "hr"].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-3 py-1 rounded-full text-sm ${
                type === t
                  ? "bg-purple-600"
                  : "bg-white/5 hover:bg-white/10"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* LIST */}
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="bg-white/5 p-5 rounded-xl border border-white/10 hover:border-purple-500 transition"
            >
              <h2 className="text-lg mb-2">{t.title}</h2>

              <p className="text-sm text-gray-300 whitespace-pre-line mb-4 line-clamp-6">
                {fillTemplate(t.message)}
              </p>

              <button
                onClick={() => copy(t.message)}
                className="bg-purple-600 px-4 py-2 rounded text-sm flex items-center gap-2"
              >
                <Copy size={14} /> Copy
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
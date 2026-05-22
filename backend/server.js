// Polyfill for pdf-parse under newer Node.js versions
globalThis.DOMMatrix = class DOMMatrix {};

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import multer from "multer";
import fs from "fs";

import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfModule = require("pdf-parse");

async function parsePDF(buffer) {
  if (typeof pdfModule === "function") return await pdfModule(buffer);
  else if (pdfModule.PDFParse) {
    const parser = new pdfModule.PDFParse(new Uint8Array(buffer));
    return await parser.getText();
  } else if (typeof pdfModule.default === "function") return await pdfModule.default(buffer);
  else return await pdfModule(buffer);
}

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ================== CORS ==================
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

const isLocalhost = (origin) => /^https?:\/\/localhost(:\d+)?$/.test(origin);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (isLocalhost(origin) || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
}));

app.use(express.json());

// ================== MULTER ==================
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"));
  },
});

// ================== GROQ CALL HELPER ==================
async function callGroq({ systemPrompt, userPrompt, temperature = 0.85, maxTokens = 600 }) {
  const messages = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: userPrompt });

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || response.statusText);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content || "";
}

// ================== RESUME CONTEXT EXTRACTOR ==================
function extractResumeContext(resumeText) {
  const text = resumeText || "";
  const lower = text.toLowerCase();

  // Detect experience level
  const yearsMatch = text.match(/(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)/i);
  const years = yearsMatch ? parseInt(yearsMatch[1]) : null;
  let experienceLevel = "developer";
  if (years !== null) {
    if (years <= 1) experienceLevel = "junior developer";
    else if (years <= 3) experienceLevel = "mid-level developer";
    else if (years <= 6) experienceLevel = "senior developer";
    else experienceLevel = "staff/principal engineer";
  }

  // Detect past companies
  const companyKeywords = ["at ", "@ ", "worked at", "engineer at", "developer at"];
  const companies = [];
  for (const kw of companyKeywords) {
    const idx = lower.indexOf(kw);
    if (idx !== -1) {
      const snippet = text.slice(idx + kw.length, idx + kw.length + 30).split(/[\n,|]/)[0].trim();
      if (snippet.length > 1 && snippet.length < 30) companies.push(snippet);
    }
  }

  // Detect education
  const hasBS = /b\.?s\.?|bachelor/i.test(text);
  const hasMS = /m\.?s\.?|master/i.test(text);
  const hasPhD = /ph\.?d/i.test(text);
  const degree = hasPhD ? "PhD" : hasMS ? "Master's" : hasBS ? "Bachelor's" : null;

  // Detect notable achievements
  const achievementPatterns = [
    /improved.*?by\s+\d+%/i,
    /reduced.*?by\s+\d+%/i,
    /increased.*?by\s+\d+%/i,
    /built.*?(serving|handling)\s+[\d,]+/i,
    /led\s+(a\s+)?team/i,
    /launched\s+\w+/i,
  ];
  const achievements = [];
  for (const pattern of achievementPatterns) {
    const match = text.match(pattern);
    if (match) achievements.push(match[0].trim());
    if (achievements.length >= 2) break;
  }

  return { experienceLevel, companies: companies.slice(0, 2), degree, achievements };
}

// ================== 📄 RESUME UPLOAD ==================
app.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const buffer = await fs.promises.readFile(file.path);
    const pdfData = await parsePDF(buffer);
    const resumeText = pdfData.text || "";

    await fs.promises.unlink(file.path);
    res.json({ resumeText });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    res.status(500).json({ error: err.message });
  }
});

// ================== LOCAL FALLBACKS ==================
function localExtractResume(resumeText) {
  const text = resumeText || "";
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  let name = "";
  for (const line of lines.slice(0, 5)) {
    if (line.length > 2 && line.length < 30 && !line.includes("@") &&
      !line.includes("/") && !line.includes(":") && /^[A-Za-z\s]+$/.test(line)) {
      name = line;
      break;
    }
  }
  if (!name) name = "Developer Candidate";

  const commonSkills = [
    "JavaScript", "TypeScript", "React", "Node.js", "Express", "Python", "Django",
    "Flask", "Java", "Spring Boot", "C++", "C#", "Go", "Rust", "Ruby", "Rails",
    "PHP", "Laravel", "HTML", "CSS", "Tailwind", "SQL", "PostgreSQL", "MongoDB",
    "MySQL", "Redis", "Firebase", "AWS", "Docker", "Kubernetes", "Git", "CI/CD",
    "Figma", "Machine Learning", "AI"
  ];
  const matchedSkills = [];
  const lowerText = text.toLowerCase();
  for (const skill of commonSkills) {
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText)) {
      matchedSkills.push(skill);
      if (matchedSkills.length >= 5) break;
    }
  }
  if (matchedSkills.length === 0) matchedSkills.push("JavaScript", "React", "Node.js");

  const commonRoles = [
    "Software Engineer", "Frontend Engineer", "Backend Engineer", "Full Stack Engineer",
    "Data Scientist", "Product Manager", "UI/UX Designer", "DevOps Engineer",
    "Mobile Developer", "QA Engineer", "AI Engineer", "Cloud Engineer"
  ];
  let role = "Software Engineer";
  for (const r of commonRoles) {
    const regex = new RegExp(`\\b${r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerText)) { role = r; break; }
  }

  return { name, skills: matchedSkills, role };
}

function localGenerateAI({ company, role, type, name, skills }) {
  const skillsList = skills?.length ? skills.slice(0, 3).join(", ") : "modern web technologies";
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  if (type === "linkedin") {
    return pick([
      `Hi! I came across your profile and noticed your work at ${company} — really interesting stuff. I'm a ${role} working with ${skillsList} and would love to connect. ${pick(["Thanks!", "Hope to chat soon!", `Best, ${name}`])}`,
      `Hey! I follow ${company}'s engineering work closely and your profile stood out. I'm ${name}, a ${role} with experience in ${skillsList}. Would love to add you to my network!`,
    ]);
  }

  if (type === "cold") {
    return `Hi,\n\nI've been following ${company}'s work for a while and I'm genuinely excited by the direction you're taking — especially on the engineering side.\n\nI'm ${name}, a ${role} with hands-on experience in ${skillsList}. I've built projects in similar domains and think my background could be a real fit for your team.\n\nWould you be open to a quick 15-minute chat? Happy to share my portfolio or resume.\n\nBest,\n${name}`;
  }

  if (type === "hr") {
    return `Hi,\n\nI'm reaching out about the ${role} opening at ${company}. I'm ${name}, a ${role} experienced in ${skillsList}, and I'm genuinely excited about this opportunity.\n\nI'd love to discuss how my background aligns with what your team is building. Could we schedule a brief call?\n\nThank you for your time!\n\nBest,\n${name}`;
  }

  // referral (default)
  return `Hi,\n\nMy name is ${name} and I'm a ${role} with experience in ${skillsList}. I noticed you work at ${company} and wanted to reach out — I'm very interested in the ${role} role there and would be incredibly grateful for a referral if you think I'd be a good fit.\n\nI'll keep this brief — happy to share my resume or portfolio. Even any tips on the process would mean a lot.\n\nThanks so much!\n\nBest,\n${name}`;
}

// ================== 🧠 EXTRACT FROM RESUME ==================
app.post("/extract-resume", async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) return res.status(400).json({ error: "resumeText is required" });

    if (!process.env.GROQ_API_KEY) {
      return res.json(localExtractResume(resumeText));
    }

    const systemPrompt = `You are a resume parser. Extract structured data from resumes accurately. Always return valid JSON only — no explanation, no markdown, no extra text.`;

    const userPrompt = `Extract from this resume:
- Full name (first + last)
- Top 5 most relevant technical skills
- Best fitting job role/title

Return ONLY this JSON:
{
  "name": "",
  "skills": [],
  "role": ""
}

Resume:
${resumeText.slice(0, 3000)}`;

    try {
      let text = await callGroq({ systemPrompt, userPrompt, temperature: 0.1, maxTokens: 300 });
      text = text.replace(/```json|```/g, "").trim();
      let parsed;
      try { parsed = JSON.parse(text); }
      catch { parsed = localExtractResume(resumeText); }
      return res.json(parsed);
    } catch (err) {
      console.warn("Groq extract failed, using local:", err.message);
      return res.json(localExtractResume(resumeText));
    }
  } catch (err) {
    console.error("EXTRACT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// ================== 🤖 GENERATE AI ==================
app.post("/generate-ai", async (req, res) => {
  try {
    const { company, role, type, name, resumeText, skills } = req.body;

    if (!company || !role || !name) {
      return res.status(400).json({ error: "company, role and name are required" });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.json({ message: localGenerateAI({ company, role, type, name, skills }) });
    }

    // Extract rich context from resume
    const ctx = extractResumeContext(resumeText || "");
    const skillLine = skills?.length ? skills.slice(0, 4).join(", ") : "software engineering";
    const achievementLine = ctx.achievements.length
      ? `Notable: ${ctx.achievements.join("; ")}`
      : "";
    const companyLine = ctx.companies.length
      ? `Previously at: ${ctx.companies.join(", ")}`
      : "";
    const degreeLine = ctx.degree ? `Education: ${ctx.degree}` : "";
    const shortResume = (resumeText || "").slice(0, 1200);

    // Banned phrases to keep messages human
    const bannedPhrases = [
      "I hope this message finds you well",
      "I hope this finds you well",
      "I am writing to express",
      "I am reaching out to express my interest",
      "I wanted to take a moment",
      "I am excited to apply",
      "I am a highly motivated",
      "passionate professional",
      "leverage my skills",
      "synergy",
      "team player",
      "fast learner",
    ].join(", ");

    const systemPrompt = `You are a professional ghostwriter who writes job outreach messages that sound like they're from a real human — not a template, not a bot.

Your writing is:
- Conversational but professional
- Specific (uses real details from the candidate's background)
- Confident without being arrogant
- Direct and concise — no fluff, no filler

You NEVER use these phrases: ${bannedPhrases}
You NEVER start with "I hope" or generic openers.
You write in first person as the candidate.
You return ONLY the final message — no subject line, no explanation, no quotes around it.`;

    const typePrompts = {
      referral: `Write a referral request message from ${name} to an employee at ${company}.

Goal: Ask them (warmly but directly) if they'd be willing to refer ${name} for a ${role} position.

Key rules:
- Sound like you already know the tech scene, not like a stranger begging
- Mention 1-2 specific skills naturally (not as a list dump)
- Keep it under 120 words
- End with your name
- Make it feel like it was written by a real person in 3 minutes, not generated`,

      cold: `Write a cold outreach email from ${name} to someone at ${company}.

Goal: Express genuine interest in joining ${company} as a ${role} and open a conversation.

Key rules:
- Open with something specific about ${company} (their product, engineering culture, or growth)
- Mention skills naturally — don't list them
- Ask for a specific action (15 min call, coffee chat, etc.)
- Under 150 words
- No subject line needed`,

      linkedin: `Write a LinkedIn connection request note from ${name} to someone at ${company}.

Goal: Get them to accept the connection.

Key rules:
- Max 60 words (LinkedIn limit)
- Sound human — like you actually looked at their profile
- Don't be needy or generic
- One specific reason you're reaching out`,

      hr: `Write a message from ${name} to an HR person at ${company} about a ${role} opening.

Goal: Express interest and get a response.

Key rules:
- Under 120 words
- Reference the specific role
- Highlight 1-2 skills that fit ${role}
- End with a clear ask (call, interview, etc.)
- Professional but warm tone`,
    };

    const basePrompt = typePrompts[type] || typePrompts.referral;

    // Pick a random tone variation to avoid repetition
    const toneVariations = [
      "Write with a tone that's direct and confident.",
      "Write with a tone that's warm and genuinely enthusiastic.",
      "Write with a tone that's humble but competent.",
      "Write with a tone that's straightforward — get to the point fast.",
      "Write with a tone that shows personality — slightly casual but still professional.",
    ];
    const tone = toneVariations[Math.floor(Math.random() * toneVariations.length)];

    const userPrompt = `${basePrompt}

Candidate Profile:
- Name: ${name}
- Role applying for: ${role}
- Top skills: ${skillLine}
- Experience level: ${ctx.experienceLevel}
${companyLine ? `- ${companyLine}` : ""}
${degreeLine ? `- ${degreeLine}` : ""}
${achievementLine ? `- ${achievementLine}` : ""}

Resume excerpt:
${shortResume || "Not provided"}

Tone direction: ${tone}

Write the message now:`;

    // Try Groq with 1 retry on failure
    let text = "";
    let attempts = 0;
    while (attempts < 2) {
      try {
        text = await callGroq({ systemPrompt, userPrompt, temperature: 0.8 + (attempts * 0.05), maxTokens: 500 });
        if (text.length > 30) break;
      } catch (err) {
        console.warn(`Groq attempt ${attempts + 1} failed:`, err.message);
      }
      attempts++;
    }

    if (!text || text.length < 30) {
      console.warn("Groq failed after retries, using local fallback");
      return res.json({ message: localGenerateAI({ company, role, type, name, skills }) });
    }

    // Clean up output
    text = text.trim();
    // Remove any accidental subject line
    text = text.replace(/^subject:.*\n/i, "").trim();
    // Remove surrounding quotes if model added them
    text = text.replace(/^["']|["']$/g, "").trim();

    res.json({ message: text });

  } catch (err) {
    console.error("GENERATE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// ================== HEALTH ==================
app.get("/", (req, res) => {
  res.json({ status: "Server running 🚀", timestamp: new Date().toISOString() });
});

// ================== 404 HANDLER ==================
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ================== GLOBAL ERROR HANDLER ==================
app.use((err, req, res, next) => {
  console.error("UNHANDLED ERROR:", err);
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
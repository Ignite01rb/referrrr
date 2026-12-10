// Polyfill for pdf-parse under newer Node.js versions
globalThis.DOMMatrix = class DOMMatrix {};

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5001;

// ================== CORS ==================
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

const isLocalhost = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);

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
  dest: path.join(__dirname, "uploads/"),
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

  // Detect notable achievements & impact bullets
  const achievementPatterns = [
    /(?:improved|reduced|increased|boosted|cut|sped up).*?\b\d+[%x]/i,
    /(?:built|architected|designed|scaled).*?(?:serving|handling|supporting)\s+[\d,]+/i,
    /led\s+(?:a\s+)?(?:team|migration|project|launch)[^\n.;]*/i,
    /(?:launched|shipped|deployed)\s+[^\n.;]{5,60}/i,
  ];
  const achievements = [];
  for (const pattern of achievementPatterns) {
    const match = text.match(pattern);
    if (match) achievements.push(match[0].trim());
    if (achievements.length >= 2) break;
  }

  return {
    years,
    experienceLevel,
    companies: companies.slice(0, 2),
    degree,
    achievements,
  };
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

function formatSkillList(skills) {
  if (!skills?.length) return "software engineering";
  if (skills.length === 1) return skills[0];
  if (skills.length === 2) return `${skills[0]} and ${skills[1]}`;
  return `${skills.slice(0, -1).join(", ")}, and ${skills[skills.length - 1]}`;
}

function normalizeSentenceFragment(text) {
  return (text || "").trim().replace(/[.]+$/, "");
}

function localGenerateAI({
  company,
  role,
  type = "referral",
  name,
  skills,
  resumeText = "",
  recipientName = "",
  jobId = "",
  connectionHook = "",
  experience = "",
  highlight = "",
  portfolioUrl = "",
  tone = "warm",
  variantSeed,
}) {
  const ctx = extractResumeContext(resumeText);
  const skillsList = formatSkillList(skills?.slice(0, 4));
  const cleanRecipient = recipientName.trim();
  const cleanHook = normalizeSentenceFragment(connectionHook);
  const cleanExp = normalizeSentenceFragment(experience);
  const cleanHighlight = normalizeSentenceFragment(
    highlight || ctx.achievements[0] || ""
  );
  const cleanJobId = jobId.trim();
  const cleanPortfolio = portfolioUrl.trim();

  const greeting = cleanRecipient
    ? tone === "casual"
      ? `Hey ${cleanRecipient},`
      : `Hi ${cleanRecipient},`
    : tone === "casual"
    ? "Hey there,"
    : "Hi,";

  const hookLine = cleanHook
    ? `${cleanHook.charAt(0).toUpperCase()}${cleanHook.slice(1)} — which is what prompted me to reach out.`
    : `I've been following what your team at ${company} is shipping and wanted to reach out directly.`;

  const expPhrase = cleanExp
    ? `with ${cleanExp} working with ${skillsList}`
    : ctx.companies.length
    ? `previously at ${ctx.companies[0]} with hands-on experience in ${skillsList}`
    : `with hands-on experience in ${skillsList}`;

  const proofLine = cleanHighlight
    ? `Most recently, I ${cleanHighlight.charAt(0).toLowerCase()}${cleanHighlight.slice(1)}.`
    : "";

  const jobRef = cleanJobId
    ? /^https?:\/\//i.test(cleanJobId)
      ? ` (${cleanJobId})`
      : ` (Req/Job ID: ${cleanJobId})`
    : "";

  const linkFooter = cleanPortfolio ? `\nProfile / work: ${cleanPortfolio}` : "";

  const signOff =
    tone === "direct"
      ? `Thanks,\n${name}`
      : tone === "casual"
      ? `Cheers,\n${name}`
      : `Best,\n${name}`;

  const pickVariant = (options) => {
    const idx =
      typeof variantSeed === "number"
        ? Math.abs(variantSeed) % options.length
        : Math.floor(Math.random() * options.length);
    return options[idx];
  };

  if (type === "linkedin") {
    const shortHook = cleanHook
      ? `${cleanHook}`
      : `your work on the ${role} side at ${company}`;
    const variants = [
      `${greeting} I noticed ${shortHook} and it really stood out. I'm ${name}, a ${role} working with ${skillsList}. Would love to connect and follow your work!`,
      `${greeting} I'm exploring ${role} roles at ${company} and came across your profile. I've been building with ${skillsList} — would be great to connect here! — ${name}`,
      `${greeting} Really admire what ${company} has been building lately. I'm a ${role} focused on ${skillsList} and would love to add you to my network. Thanks! — ${name}`,
    ];
    let note = pickVariant(variants);
    if (note.length > 295) {
      note = `${greeting} Exploring ${role} roles at ${company} (${skillsList}). Would love to connect! — ${name}`.slice(0, 295);
    }
    return note;
  }

  if (type === "cold") {
    const variants = [
      `${greeting}\n\n${hookLine}\n\nI'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""} I'm really interested in joining ${company} as a ${role}${jobRef} and think my background maps closely to what your team needs.\n\nWould you be open to a quick 15-minute chat next week? Happy to share my resume.${linkFooter}\n\n${signOff}`,
      `${greeting}\n\nI'll keep this brief — ${hookLine} I'm currently looking at ${role} opportunities at ${company}${jobRef}.\n\nAs a ${role} ${expPhrase}, I enjoy shipping practical, high-impact work.${proofLine ? ` ${proofLine}` : ""}\n\nCould we set up a short call to see if there's a fit on your team?${linkFooter}\n\nThanks for your time,\n${name}`,
      `${greeting}\n\nI noticed ${company} is growing its ${role} team${jobRef} and wanted to introduce myself. I'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""}\n\nIf you're open to it, I'd love to grab 10–15 minutes to learn what your team is prioritizing right now and share how I can help.${linkFooter}\n\n${signOff}`,
    ];
    return pickVariant(variants);
  }

  if (type === "hr") {
    const variants = [
      `${greeting}\n\nI'm reaching out regarding the ${role} opening at ${company}${jobRef}. I'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""}\n\nI've already submitted my application and would love to connect for a brief screen if my background aligns with what you're hiring for.${linkFooter}\n\nThank you for your time!\n\n${signOff}`,
      `${greeting}\n\nI saw the ${role} role at ${company}${jobRef} and wanted to share a quick note on why I'd be a strong match. I'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""}\n\nWould you be open to a quick chat about the role and next steps?${linkFooter}\n\nAppreciate your time,\n${name}`,
      `${greeting}\n\nI'm exploring the ${role} position at ${company}${jobRef} and wanted to reach out directly. My background is ${expPhrase}.${proofLine ? ` ${proofLine}` : ""}\n\nHappy to send over my resume or jump on an intro call whenever convenient.${linkFooter}\n\n${signOff}`,
    ];
    return pickVariant(variants);
  }

  if (type === "followup") {
    const variants = [
      `${greeting}\n\nJust floating this back up in case my last note got buried — totally understand how busy things get at ${company}.\n\nI'm still very excited about the ${role} role${jobRef}.${proofLine ? ` Since reaching out, I also ${cleanHighlight.charAt(0).toLowerCase()}${cleanHighlight.slice(1)}.` : ` My core focus remains ${skillsList}.`}\n\nNo pressure at all, just wanted to reiterate my interest if you have a spare minute.${linkFooter}\n\nThanks again,\n${name}`,
      `${greeting}\n\nHope your week is going well! Wanted to send a quick follow-up regarding the ${role} opening at ${company}${jobRef}.\n\nI'm a ${role} ${expPhrase} and would still be thrilled to chat or be considered if the team is still reviewing candidates.${linkFooter}\n\nAppreciate your time either way!\n\n${signOff}`,
      `${greeting}\n\nCircling back briefly on my earlier note about the ${role} position at ${company}${jobRef}. Know your inbox is probably packed, so keeping this short — happy to share my resume or answer any questions if the role is still open.${linkFooter}\n\n${signOff}`,
    ];
    return pickVariant(variants);
  }

  if (type === "coffee") {
    const variants = [
      `${greeting}\n\n${hookLine}\n\nI'm ${name}, a ${role} ${expPhrase}, and I'm exploring teams like ${company} for my next step. I'm not asking for a job right away — I'd genuinely love to hear what working on your team looks like day-to-day and any advice you'd share.\n\nWould you be open to a quick 15-minute virtual coffee sometime next week?${linkFooter}\n\n${signOff}`,
      `${greeting}\n\nI've been learning more about how ${company} builds its ${role} org, and your background really stood out.${cleanHook ? ` (${cleanHook}.)` : ""}\n\nI'm ${name} (${expPhrase}). If you ever have 15 minutes for a quick chat about your experience at ${company} and what you look for in engineers, I'd really appreciate it!${linkFooter}\n\nThanks so much,\n${name}`,
    ];
    return pickVariant(variants);
  }

  // referral (default)
  const variants = [
    `${greeting}\n\n${hookLine} I'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""}\n\nI noticed the ${role} opening at ${company}${jobRef} and it aligns really closely with what I've been building. If you're comfortable after glancing at my background, I'd be super grateful for a referral — or even any quick tips on the team.${linkFooter}\n\nThanks so much!\n\n${signOff}`,
    `${greeting}\n\nI hope things are going well at ${company}! ${cleanHook ? `${cleanHook.charAt(0).toUpperCase()}${cleanHook.slice(1)}, and I saw` : "I came across"} the ${role} role${jobRef} on your team.\n\nI'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""} I know referrals carry real weight, so I'm happy to share my resume first so you can see if I'd be a solid fit.\n\nWould you be open to referring me or chatting briefly?${linkFooter}\n\nAppreciate it,\n${name}`,
    `${greeting}\n\nQuick note — I'm applying for the ${role} position at ${company}${jobRef} and noticed your work there. I'm ${name}, a ${role} ${expPhrase}.${proofLine ? ` ${proofLine}` : ""}\n\nIf my profile looks relevant, would you be open to putting in a referral for me? Happy to send a 2-line blurb + resume to make it effortless on your end.${linkFooter}\n\nThanks for considering,\n${name}`,
  ];
  return pickVariant(variants);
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
    const {
      company,
      role,
      type = "referral",
      name,
      resumeText = "",
      skills = [],
      recipientName = "",
      jobId = "",
      connectionHook = "",
      experience = "",
      highlight = "",
      portfolioUrl = "",
      tone = "warm",
      variantSeed,
    } = req.body;

    if (!company || !role || !name) {
      return res.status(400).json({ error: "company, role and name are required" });
    }

    const genParams = {
      company,
      role,
      type,
      name,
      resumeText,
      skills,
      recipientName,
      jobId,
      connectionHook,
      experience,
      highlight,
      portfolioUrl,
      tone,
      variantSeed,
    };

    if (!process.env.GROQ_API_KEY) {
      return res.json({ message: localGenerateAI(genParams) });
    }

    // Extract rich context from resume
    const ctx = extractResumeContext(resumeText || "");
    const skillLine = skills?.length ? skills.slice(0, 5).join(", ") : "software engineering";
    const achievementLine = highlight
      ? `Key achievement / project: ${highlight}`
      : ctx.achievements.length
      ? `Notable from resume: ${ctx.achievements.join("; ")}`
      : "";
    const companyLine = ctx.companies.length
      ? `Previously at: ${ctx.companies.join(", ")}`
      : "";
    const degreeLine = ctx.degree ? `Education: ${ctx.degree}` : "";
    const shortResume = (resumeText || "").slice(0, 1400);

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
- Conversational, grounded, and genuine
- Specific (uses real details: recipient name, hook, job ID, achievements, skills, portfolio if provided)
- Confident without being arrogant or desperate
- Direct and concise — no fluff, no filler

You NEVER use these phrases: ${bannedPhrases}
You NEVER start with "I hope" or generic openers.
You write in first person as the candidate.
You return ONLY the final message — no subject line, no explanation, no quotes around it.`;

    const recipientLabel = recipientName ? recipientName : "someone at " + company;

    const typePrompts = {
      referral: `Write a referral request message from ${name} to ${recipientLabel} at ${company}.

Goal: Warmly and respectfully ask if they'd be open to referring ${name} for the ${role} role${jobId ? ` (Job ID/Link: ${jobId})` : ""}, making it effortless for them to say yes or give quick feedback.

Key rules:
- Greet ${recipientName ? recipientName : "them"} naturally ("Hi ${recipientName || ""},")
- If a personalization hook is given, weave it in naturally at the start
- Mention 1-2 specific skills and the concrete achievement/project naturally
- Keep it under 130 words and end with ${name}`,

      cold: `Write a cold outreach email from ${name} to ${recipientLabel} at ${company}.

Goal: Express genuine interest in joining ${company} as a ${role}${jobId ? ` (${jobId})` : ""} and ask for a brief 15-minute chat.

Key rules:
- Open with the personalization hook or something specific about ${company}
- Mention skills + concrete proof/achievement naturally
- Ask for a specific low-friction action (15-min chat)
- Under 150 words, no subject line`,

      linkedin: `Write a LinkedIn connection request note from ${name} to ${recipientLabel} at ${company}.

Goal: Get them to accept the connection request genuinely.

Key rules:
- STRICTLY under 280 characters total (LinkedIn 300-char limit)
- Sound like a real person who looked at their profile or work
- Mention 1-2 skills or why connecting`,

      hr: `Write a direct message from ${name} to a recruiter / HR person (${recipientName || "recruiter"}) at ${company} about the ${role} opening${jobId ? ` (${jobId})` : ""}.

Goal: Highlight clear role fit and get an intro screen.

Key rules:
- Under 125 words
- Reference the role${jobId ? " and job ID" : ""} clearly
- Highlight relevant experience, 1-2 skills, and concrete impact
- End with a polite, clear CTA`,

      followup: `Write a polite, zero-guilt follow-up message from ${name} to ${recipientLabel} at ${company} regarding the ${role} role${jobId ? ` (${jobId})` : ""}.

Goal: Gently bump the conversation without sounding pushy or needy.

Key rules:
- Under 100 words
- Acknowledge they are busy
- Reiterate 1 quick value point or update
- Give an easy out ("no pressure at all")`,

      coffee: `Write a genuine informational / coffee chat request from ${name} to ${recipientLabel} at ${company}.

Goal: Ask for a 15-minute chat to learn about their team and experience at ${company} (without asking for a job directly).

Key rules:
- Under 115 words
- Lead with why you're reaching out to them specifically
- Show brief relevant background (${role} / ${skillLine})
- Clear low-pressure 15-minute ask`,
    };

    const basePrompt = typePrompts[type] || typePrompts.referral;

    const toneMap = {
      warm: "Write with a warm, genuinely enthusiastic, human tone.",
      direct: "Write with a crisp, direct, high-signal tone — respect their time and get to the point fast.",
      story: "Write with an impact-driven tone — foreground concrete results, projects, and metrics.",
      casual: "Write with a friendly, slightly conversational peer-to-peer tone while staying respectful.",
    };
    const toneInstruction = toneMap[tone] || toneMap.warm;

    const userPrompt = `${basePrompt}

Candidate & Target Context:
- Candidate Name: ${name}
${recipientName ? `- Recipient Name: ${recipientName}` : ""}
- Target Company: ${company}
- Role applying for: ${role}
${jobId ? `- Job ID / Posting Link: ${jobId}` : ""}
${connectionHook ? `- Personalization / Why reaching out to them: ${connectionHook}` : ""}
- Experience / Level: ${experience || ctx.experienceLevel}
- Top skills: ${skillLine}
${companyLine ? `- ${companyLine}` : ""}
${degreeLine ? `- ${degreeLine}` : ""}
${achievementLine ? `- ${achievementLine}` : ""}
${portfolioUrl ? `- LinkedIn / Portfolio URL: ${portfolioUrl}` : ""}

Resume excerpt:
${shortResume || "Not provided"}

Tone direction: ${toneInstruction}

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
      return res.json({ message: localGenerateAI(genParams) });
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
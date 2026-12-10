// src/services/api.js

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5001";

/**
 * Call the AI outreach text generation API
 */
export const generateAI = async (data) => {
  const res = await fetch(`${BACKEND_URL}/generate-ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    console.error("BACKEND ERROR 👉", result);
    throw new Error(result.error || "Generation request failed");
  }

  return result;
};

/**
 * Upload a PDF resume to extract raw text content
 */
export const uploadResume = async (file) => {
  const formData = new FormData();
  formData.append("resume", file);

  const res = await fetch(`${BACKEND_URL}/upload-resume`, {
    method: "POST",
    body: formData,
  });

  const result = await res.json();

  if (!res.ok) {
    console.error("UPLOAD ERROR 👉", result);
    throw new Error(result.error || "Resume upload failed");
  }

  return result;
};

/**
 * Extract Name, Top 5 Skills, and Suggested Role from Resume Text
 */
export const extractResume = async (resumeText) => {
  const res = await fetch(`${BACKEND_URL}/extract-resume`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resumeText }),
  });

  const result = await res.json();

  if (!res.ok) {
    console.error("EXTRACTION ERROR 👉", result);
    throw new Error(result.error || "AI profile extraction failed");
  }

  return result;
};
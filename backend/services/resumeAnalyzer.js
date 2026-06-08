import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

/* ---------------- PDF TEXT ---------------- */
export const extractTextFromPDF = async (pdfBuffer) => {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (err) {
    console.error("PDF error:", err);
    throw new Error("Failed to read PDF");
  }
};

/* ---------------- OPENROUTER CALL ---------------- */
const callOpenRouter = async (prompt) => {
  const res = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'openai/gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      response_format: { type: 'json_object' }
    })
  });

  if (!res.ok) {
    throw new Error("OpenRouter API failed");
  }

  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
};

/* ---------------- MOCK FALLBACK ---------------- */
const getMockAnalysis = () => ({
  technicalSkills: ["JavaScript", "React", "Node.js", "Python"],
  softSkills: ["Communication", "Teamwork", "Problem Solving"],
  experienceYears: 2,
  educationLevel: "Bachelor's Degree",
  suggestedRoles: ["Software Developer", "Frontend Developer"]
});

/* ---------------- ANALYSIS ---------------- */
export const analyzeResumeWithAI = async (text) => {
  if (!OPENROUTER_API_KEY) {
    console.log("Using mock data");
    return getMockAnalysis();
  }

  try {
    const prompt = `
    Analyze this resume and return STRICT JSON:
    {
      "technicalSkills": [],
      "softSkills": [],
      "experienceYears": number,
      "educationLevel": "",
      "suggestedRoles": []
    }

    Resume:
    ${text.slice(0, 2000)}
    `;

    return await callOpenRouter(prompt);

  } catch (err) {
    console.error("AI error:", err);
    return getMockAnalysis();
  }
};

/* ---------------- NEW FEATURE: RESUME SCORE ---------------- */
export const calculateResumeScore = (skills, experience) => {
  let score = 0;
  score += (skills?.length || 0) * 5;
  score += (experience || 0) * 10;
  return Math.min(score, 100);
};

/* ---------------- NEW FEATURE: AI SUGGESTIONS ---------------- */
export const generateSuggestions = (skills) => {
  return [
    "Add measurable achievements (e.g., improved performance by 30%)",
    "Include GitHub portfolio projects",
    "Use bullet points for clarity",
    "Add certifications if available",
    skills?.length < 5 ? "Learn more in-demand skills" : "Focus on advanced concepts"
  ];
};

/* ---------------- ROLE MATCHING (FINAL FIX) ---------------- */
export const matchSkillsToJobRoles = (skills, jobRoles) => {
  if (!skills?.length || !jobRoles?.length) return [];

  return jobRoles
    .map((roleObj) => {
      const required = roleObj.requiredSkills || [];

      const matched = skills.filter((s) =>
        required.some((r) =>
          r.toLowerCase().includes(s.toLowerCase())
        )
      );

      const percentage = Math.round(
        (matched.length / (required.length || 1)) * 100
      );

      return {
        role:
          (roleObj.title ||
            roleObj.name ||
            roleObj.role ||
            "").trim() || "Software Developer",

        matchPercentage: Math.max(20, percentage),

        matchedSkills: matched,

        missingSkills: required.filter(
          (r) =>
            !matched.some((m) =>
              r.toLowerCase().includes(m.toLowerCase())
            )
        )
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 5);
};
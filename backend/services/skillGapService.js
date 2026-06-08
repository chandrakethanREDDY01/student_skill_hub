import JobRole from '../models/JobRole.js';

/* ---------------- MAIN FUNCTION ---------------- */
export async function computeSkillGap(userSkills = [], careerGoal = "") {
  try {
    /* -------- Normalize input -------- */
    const normalizedUserSkills = userSkills.map(normalizeSkill);

    /* -------- Find role (flexible search) -------- */
    let jobRole = await JobRole.findOne({
      title: { $regex: new RegExp(careerGoal, "i") }
    });

    /* -------- Fallback roles (NO ERROR NOW) -------- */
    if (!jobRole) {
      jobRole = getFallbackRole(careerGoal);
    }

    const required = jobRole.requiredSkills.map(normalizeSkill);

    const userSet = new Set(normalizedUserSkills);
    const requiredSet = new Set(required);

    /* -------- Matching -------- */
    const matched = required.filter((s) => userSet.has(s));
    const missing = required.filter((s) => !userSet.has(s));

    const matchPercentage = required.length
      ? Math.round((matched.length / required.length) * 100)
      : 0;

    /* -------- Skill Gap Level (NEW FEATURE) -------- */
    const gapLevel =
      matchPercentage > 70
        ? "Low"
        : matchPercentage > 40
        ? "Medium"
        : "High";

    return {
      role: jobRole.title || "Software Developer",

      userSkills: [...userSet],
      requiredSkills: required,
      matchedSkills: matched,
      missingSkills: missing,

      matchPercentage,
      gapLevel, // 🔥 NEW

      suggestions: generateSuggestions(missing), // 🔥 NEW
    };

  } catch (err) {
    console.error("Skill gap error:", err);

    return {
      role: "Software Developer",
      userSkills: [],
      requiredSkills: [],
      matchedSkills: [],
      missingSkills: [],
      matchPercentage: 0,
      gapLevel: "High",
      suggestions: ["Unable to analyze skills"]
    };
  }
}

/* ---------------- NORMALIZE ---------------- */
function normalizeSkill(skill) {
  return String(skill).toLowerCase().trim();
}

/* ---------------- FALLBACK ROLES ---------------- */
function getFallbackRole(goal) {
  const g = goal.toLowerCase();

  if (g.includes("frontend")) {
    return {
      title: "Frontend Developer",
      requiredSkills: ["html", "css", "javascript", "react"]
    };
  }

  if (g.includes("backend")) {
    return {
      title: "Backend Developer",
      requiredSkills: ["node.js", "express", "mongodb", "api"]
    };
  }

  if (g.includes("data")) {
    return {
      title: "Data Analyst",
      requiredSkills: ["python", "sql", "excel", "statistics"]
    };
  }

  return {
    title: "Software Developer",
    requiredSkills: ["javascript", "git", "problem solving"]
  };
}

/* ---------------- SUGGESTIONS (AI-LIKE FEATURE) ---------------- */
function generateSuggestions(missingSkills) {
  if (!missingSkills.length) {
    return ["You are almost job-ready 🚀"];
  }

  return [
    `Focus on learning: ${missingSkills.slice(0, 3).join(", ")}`,
    "Build 1-2 real-world projects",
    "Practice coding daily",
    "Contribute to open source (GitHub)",
    "Prepare for interviews"
  ];
}
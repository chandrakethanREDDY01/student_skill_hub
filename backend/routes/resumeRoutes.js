import express from 'express';
import multer from 'multer';

import {
  extractTextFromPDF,
  analyzeResumeWithAI,
  matchSkillsToJobRoles
} from '../services/resumeAnalyzer.js';

import JobRole from '../models/JobRole.js';

const router = express.Router();

/* ---------------- MULTER ---------------- */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF allowed'), false);
    }
  }
});

/* ---------------- HELPERS ---------------- */
const normalize = (arr = []) =>
  arr.map(s => String(s).toLowerCase().trim());

/* ---------------- RESUME SCORE ---------------- */
const calculateResumeScore = (skills = [], experience = 0) => {
  return Math.min((skills.length * 5) + (experience * 10), 100);
};

/* ---------------- SUGGESTIONS ---------------- */
const generateSuggestions = (skills = []) => {
  if (!skills.length) return ["Add technical skills to your resume"];

  return [
    "Add measurable achievements (e.g., improved performance by 20%)",
    "Include GitHub projects",
    "Use clear bullet points",
    skills.length < 5 ? "Learn more in-demand skills" : "Focus on advanced topics"
  ];
};

/* ---------------- ROADMAP ---------------- */
const generateLearningRoadmap = (userSkills, requiredSkills, careerGoal) => {

  const user = normalize(userSkills);
  const required = normalize(requiredSkills);

  const missing = required.filter(
    skill => !user.some(s => s.includes(skill))
  );

  const skillsToLearn =
    missing.length > 0
      ? missing.slice(0, 6) // 🔥 limit roadmap length
      : ["system design", "advanced patterns", "scalability"];

  return {
    careerGoal,
    weeks: skillsToLearn.map((skill, i) => ({
      week: i + 1,
      title: `Master ${skill}`,
      topics: [
        `Understand ${skill}`,
        `Practice ${skill}`,
        `Build mini project`
      ],
      practice: `Build a project using ${skill}`,
      estimatedHours: 10 + i * 3
    })),
    missingSkills: skillsToLearn,
    summary: {
      totalSkills: skillsToLearn.length,
      difficulty: skillsToLearn.length > 5 ? "Advanced" : "Intermediate"
    }
  };
};

/* ---------------- UPLOAD RESUME ---------------- */
router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No resume uploaded'
      });
    }

    /* -------- Extract text -------- */
    const text = await extractTextFromPDF(req.file.buffer);

    /* -------- AI analysis -------- */
    let analysis = {};
    try {
      analysis = await analyzeResumeWithAI(text);
    } catch {
      analysis = {};
    }

    /* -------- Safe defaults -------- */
    const technicalSkills = analysis?.technicalSkills || [];
    const softSkills = analysis?.softSkills || [];

    /* -------- Fetch roles -------- */
    let jobRoles = await JobRole.find().lean();

    if (!jobRoles.length) {
      jobRoles = [
        {
          title: "Software Developer",
          requiredSkills: ["JavaScript", "React", "Node.js"]
        }
      ];
    }

    /* -------- Match roles -------- */
    const matchedRoles = matchSkillsToJobRoles(
      technicalSkills,
      jobRoles
    );

    /* -------- Score -------- */
    const resumeScore = calculateResumeScore(
      technicalSkills,
      analysis?.experienceYears || 0
    );

    /* -------- Suggestions -------- */
    const suggestions = generateSuggestions(technicalSkills);

    res.json({
      success: true,
      data: {
        extractedSkills: {
          technical: technicalSkills,
          soft: softSkills
        },
        experienceYears: analysis?.experienceYears || 0,
        educationLevel: analysis?.educationLevel || "Not specified",
        suggestedRoles: matchedRoles,
        resumeScore,
        suggestions
      }
    });

  } catch (err) {
    console.error("Upload error:", err);

    res.status(500).json({
      success: false,
      error: "Failed to analyze resume"
    });
  }
});

/* ---------------- GENERATE ROADMAP ---------------- */
router.post('/generate-roadmap', async (req, res) => {
  try {
    const { skills = [], careerGoal } = req.body;

    if (!careerGoal) {
      return res.status(400).json({
        success: false,
        error: 'Career goal required'
      });
    }

    const jobRole = await JobRole.findOne({
      title: { $regex: new RegExp(careerGoal, 'i') }
    }).lean();

    const requiredSkills =
      jobRole?.requiredSkills ||
      ["JavaScript", "React", "Git", "Problem Solving"];

    const roadmap = generateLearningRoadmap(
      skills,
      requiredSkills,
      careerGoal
    );

    res.json({
      success: true,
      roadmap
    });

  } catch (err) {
    console.error("Roadmap error:", err);

    res.status(500).json({
      success: false,
      error: "Failed to generate roadmap"
    });
  }
});

export default router;
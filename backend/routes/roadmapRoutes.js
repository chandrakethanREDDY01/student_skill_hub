import express from 'express';
import multer from 'multer';

import {
  extractTextFromPDF,
  analyzeResumeWithAI,
  matchSkillsToJobRoles
} from '../services/resumeAnalyzer.js';

import {
  getRealJobRecommendations,
  getInternshipRecommendations
} from '../services/jobRecommender.js';

import JobRole from '../models/JobRole.js';

/* ✅ ADD THIS (IMPORTANT FIX) */
import { generateRoadmap } from '../services/roadmapService.js';

const router = express.Router();

/* ---------------------- Multer Config ---------------------- */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

/* ---------------------- Upload Resume ---------------------- */
router.post('/upload', upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No resume uploaded' });
    }

    const resumeText = await extractTextFromPDF(req.file.buffer);

    const analysis = await analyzeResumeWithAI(resumeText);

    const jobRoles = await JobRole.find();

    const matchedRoles = matchSkillsToJobRoles(
      analysis.technicalSkills,
      jobRoles
    );

    const topRole = matchedRoles[0]?.role;

    let jobRecommendations = [];
    let internshipRecommendations = [];

    if (topRole) {
      jobRecommendations = await getRealJobRecommendations(topRole);
      internshipRecommendations = await getInternshipRecommendations(topRole);
    }

    res.json({
      success: true,
      extractedSkills: {
        technical: analysis.technicalSkills,
        soft: analysis.softSkills
      },
      experienceYears: analysis.experienceYears,
      educationLevel: analysis.educationLevel,
      suggestedRoles: matchedRoles.slice(0, 3),
      recommendations: {
        jobs: jobRecommendations,
        internships: internshipRecommendations
      }
    });

  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

/* ---------------------- Generate Roadmap ---------------------- */
router.post('/generate', async (req, res) => {
  try {
    console.log("REQ BODY:", req.body);

    const {
      skills = [],
      careerGoal,
      missingSkills = []
    } = req.body;

    if (!careerGoal) {
      return res.status(400).json({ error: 'careerGoal is required' });
    }

    const roadmap = await generateRoadmap(
      skills,
      careerGoal,
      missingSkills
    );

    console.log("ROADMAP:", roadmap);

    res.json({
      success: true,
      roadmap
    });

  } catch (error) {
    console.error('❌ Roadmap error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
import User from '../models/User.js';
import { computeSkillGap } from '../services/skillGapService.js';

/* ---------------- GET RECENT ---------------- */
export async function getRecent(req, res) {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const limit = Math.min(parseInt(req.query.limit, 10) || 5, 20);

    const assessments = await User.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({
      success: true,
      count: assessments.length,
      assessments
    });

  } catch (err) {
    console.error("Get recent error:", err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assessments'
    });
  }
}

/* ---------------- CREATE ASSESSMENT ---------------- */
export async function postAssessment(req, res) {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized - login required'
      });
    }

    const { name, skills = [], careerGoal } = req.body;

    if (!careerGoal) {
      return res.status(400).json({
        success: false,
        error: 'careerGoal is required'
      });
    }

    const skillGap = await computeSkillGap(skills, careerGoal);

    const assessment = await User.create({
      userId: req.user.userId,
      name: name?.trim() || 'User',
      skills,
      careerGoal,
      skillGap
    });

    res.status(201).json({
      success: true,
      assessmentId: assessment._id,
      skillGap
    });

  } catch (err) {
    console.error("Post assessment error:", err);
    res.status(500).json({
      success: false,
      error: err.message || 'Assessment failed'
    });
  }
}

/* ---------------- GET ALL ---------------- */
export async function getAllAssessments(req, res) {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const assessments = await User.find({
      userId: req.user.userId
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: assessments.length,
      assessments
    });

  } catch (err) {
    console.error("Get all error:", err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assessments'
    });
  }
}

/* ---------------- GET ONE ---------------- */
export async function getOneAssessment(req, res) {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const assessment = await User.findOne({
      _id: req.params.id,
      userId: req.user.userId
    }).lean();

    if (!assessment) {
      return res.status(404).json({
        success: false,
        error: 'Assessment not found'
      });
    }

    res.json({
      success: true,
      assessment
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch assessment'
    });
  }
}

/* ---------------- DELETE ---------------- */
export async function deleteAssessment(req, res) {
  try {
    if (!req.user?.userId) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized'
      });
    }

    const deleted = await User.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Assessment not found'
      });
    }

    res.json({
      success: true,
      message: 'Assessment deleted'
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Delete failed'
    });
  }
}
import express from 'express';
import JobRole from '../models/JobRole.js';

const router = express.Router();

/* ---------------- GET ALL ROLES ---------------- */
/* Optional: ?search=developer */
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;

    let query = {};

    if (search) {
      query.title = { $regex: new RegExp(search, 'i') };
    }

    const roles = await JobRole.find(query).lean();

    res.json({
      success: true,
      count: roles.length,
      roles
    });

  } catch (err) {
    console.error("Job roles error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch roles"
    });
  }
});

/* ---------------- GET ROLE BY ID ---------------- */
router.get('/:id', async (req, res) => {
  try {
    const role = await JobRole.findById(req.params.id).lean();

    if (!role) {
      return res.status(404).json({
        success: false,
        error: "Role not found"
      });
    }

    res.json({
      success: true,
      role
    });

  } catch (err) {
    console.error("Get role error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch role"
    });
  }
});

/* ---------------- GET ROLE BY NAME ---------------- */
router.get('/name/:name', async (req, res) => {
  try {
    const role = await JobRole.findOne({
      title: { $regex: new RegExp(req.params.name, 'i') }
    }).lean();

    if (!role) {
      return res.status(404).json({
        success: false,
        error: "Role not found"
      });
    }

    res.json({
      success: true,
      role
    });

  } catch (err) {
    console.error("Get role by name error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch role"
    });
  }
});

export default router;
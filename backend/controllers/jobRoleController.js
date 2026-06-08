import JobRole from '../models/JobRole.js';

/* ---------------- GET ALL ROLES ---------------- */
/**
 * GET /api/job-roles
 * Optional query: ?search=developer
 */
export async function getAll(req, res) {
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
      jobRoles: roles
    });

  } catch (err) {
    console.error("Get roles error:", err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch job roles'
    });
  }
}

/* ---------------- GET SINGLE ROLE ---------------- */
/**
 * GET /api/job-roles/:id
 */
export async function getOne(req, res) {
  try {
    const role = await JobRole.findById(req.params.id).lean();

    if (!role) {
      return res.status(404).json({
        success: false,
        error: 'Role not found'
      });
    }

    res.json({
      success: true,
      jobRole: role
    });

  } catch (err) {
    console.error("Get one role error:", err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch role'
    });
  }
}

/* ---------------- GET BY NAME (IMPORTANT FOR YOUR APP) ---------------- */
/**
 * GET /api/job-roles/name/:name
 */
export async function getByName(req, res) {
  try {
    const { name } = req.params;

    const role = await JobRole.findOne({
      title: { $regex: new RegExp(name, 'i') }
    }).lean();

    if (!role) {
      return res.status(404).json({
        success: false,
        error: 'Role not found'
      });
    }

    res.json({
      success: true,
      jobRole: role
    });

  } catch (err) {
    console.error("Get role by name error:", err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch role'
    });
  }
}
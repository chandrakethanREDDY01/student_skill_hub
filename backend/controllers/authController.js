import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import AuthUser from '../models/AuthUser.js';

const JWT_SECRET = process.env.JWT_SECRET || 'skillbridge-secret';
const SALT_ROUNDS = 10;

/* ---------------- REGISTER ---------------- */
export async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters'
      });
    }

    const existing = await AuthUser.findOne({
      email: email.trim().toLowerCase()
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await AuthUser.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user)
    });

  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({
      success: false,
      error: 'Registration failed'
    });
  }
}

/* ---------------- LOGIN ---------------- */
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password required'
      });
    }

    const user = await AuthUser.findOne({
      email: email.trim().toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      token,
      user: sanitizeUser(user)
    });

  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
}

/* ---------------- GET CURRENT USER ---------------- */
export async function getMe(req, res) {
  try {
    const user = await AuthUser.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      user: sanitizeUser(user)
    });

  } catch (err) {
    console.error("GetMe error:", err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user'
    });
  }
}

/* ---------------- HELPERS ---------------- */
function generateToken(user) {
  return jwt.sign(
    { userId: user._id, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email
  };
}
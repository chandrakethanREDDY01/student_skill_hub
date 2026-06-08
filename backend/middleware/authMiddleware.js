import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'skillbridge-secret';

export const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    /* 🔥 Strict check */
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized, no token'
      });
    }

    const token = authHeader.split(' ')[1];

    /* 🔥 Verify token */
    const decoded = jwt.verify(token, JWT_SECRET);

    /* 🔥 Attach user */
    req.user = decoded;

    next();

  } catch (err) {
    console.error("Auth error:", err.message);

    return res.status(401).json({
      success: false,
      error: 'Invalid or expired token'
    });
  }
};
const { verifyToken } = require('../utils/jwt');
const { User } = require('../models');

const authenticate = async (req, res, next) => {
  try {
    // Check Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const token = authHeader.split(' ')[1];

    // Guard against literal "null" or "undefined" strings
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({ success: false, message: 'Invalid token format.' });
    }

    // Verify signature and expiry
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Token is invalid or expired. Please login again.' });
    }

    // CRITICAL FIX: JWT payload stores "id" not "user_id"
    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'name', 'email', 'role', 'organization_id', 'avatar'],
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found. Please login again.' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Auth middleware error:', err.message);
    return res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

module.exports = { authenticate };

const jwt = require('jsonwebtoken');

// Generate JWT token
// Payload stores: id, role, organization_id
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      organization_id: user.organization_id,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Verify and decode JWT token
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = { generateToken, verifyToken };

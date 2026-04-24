const { validationResult } = require('express-validator');
const authService = require('../services/authService');
const { generateToken } = require('../utils/jwt');

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, orgName, orgId } = req.body;
    const result = await authService.register({ name, email, password, orgName, orgId });

    res.status(201).json({ success: true, message: 'Registration successful.', data: result });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;
    const result = await authService.login({ email, password });

    res.status(200).json({ success: true, message: 'Login successful.', data: result });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const me = async (req, res) => {
  res.status(200).json({ success: true, data: { user: req.user } });
};

// Google OAuth callback - redirect to frontend with token
const googleCallback = async (req, res) => {
  try {
    const user = req.user;
    const token = generateToken(user);

    // Redirect to frontend with token in query string
    // Frontend will save it to localStorage
    res.redirect(`${process.env.FRONTEND_URL}/auth/google/success?token=${token}&userId=${user.id}&name=${encodeURIComponent(user.name)}&email=${encodeURIComponent(user.email)}&role=${user.role}&orgId=${user.organization_id}`);
  } catch (err) {
    res.redirect(`${process.env.FRONTEND_URL}/login?error=google_auth_failed`);
  }
};

module.exports = { register, login, me, googleCallback };

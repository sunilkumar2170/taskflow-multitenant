const bcrypt = require('bcryptjs');
const { User, Organization } = require('../models');
const { generateToken } = require('../utils/jwt');
const { log } = require('../utils/logger');

const register = async ({ name, email, password, orgName, orgId }) => {
  // Check email not already taken
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    const err = new Error('Email already registered. Please login.');
    err.status = 409;
    throw err;
  }

  let org;

  if (orgId) {
    // User wants to join an existing org
    org = await Organization.findByPk(orgId);
    if (!org) {
      const err = new Error('Organization not found. Check the ID and try again.');
      err.status = 404;
      throw err;
    }
  } else if (orgName) {
    // User wants to create a new org
    const existingOrg = await Organization.findOne({ where: { name: orgName } });
    if (existingOrg) {
      const err = new Error('Organization name already taken. Choose a different name.');
      err.status = 409;
      throw err;
    }
    const slug = orgName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
    org = await Organization.create({ name: orgName, slug });
  } else {
    const err = new Error('Provide either orgName (to create) or orgId (to join).');
    err.status = 400;
    throw err;
  }

  // First member of the org becomes admin, rest become members
  const existingMembers = await User.count({ where: { organization_id: org.id } });
  const role = existingMembers === 0 ? 'admin' : 'member';

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
    organization_id: org.id,
  });

  // Log user join
  await log({
    action: 'user_joined',
    user_id: user.id,
    organization_id: org.id,
    metadata: { userName: user.name, role },
  });

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organization_id: user.organization_id,
      organization: { id: org.id, name: org.name },
    },
  };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({
    where: { email },
    include: [{ association: 'organization', attributes: ['id', 'name'] }],
  });

  if (!user) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  // Google OAuth users have no password
  if (user.password === 'GOOGLE_OAUTH_NO_PASSWORD') {
    const err = new Error('This account uses Google sign-in. Please use the Google button.');
    err.status = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const err = new Error('Invalid email or password.');
    err.status = 401;
    throw err;
  }

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organization_id: user.organization_id,
      organization: user.organization ? { id: user.organization.id, name: user.organization.name } : null,
    },
  };
};

module.exports = { register, login };

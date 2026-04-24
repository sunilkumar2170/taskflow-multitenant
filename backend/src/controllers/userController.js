const { User } = require('../models');

const getOrgMembers = async (req, res) => {
  try {
    const members = await User.findAll({
      where: { organization_id: req.user.organization_id },
      attributes: ['id', 'name', 'email', 'role', 'avatar', 'createdAt'],
    });
    res.status(200).json({ success: true, data: members });
  } catch (err) {
    console.error('getOrgMembers error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch members.' });
  }
};

module.exports = { getOrgMembers };

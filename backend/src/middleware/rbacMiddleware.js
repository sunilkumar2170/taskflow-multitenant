const { Task } = require('../models');

// Check if user has required role
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden. Insufficient permissions.' });
    }
    next();
  };
};

// Check if user can modify this specific task
// Admin: can modify any task in their org
// Member: can only modify tasks they created
const canModifyTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: {
        id: req.params.id,
        organization_id: req.user.organization_id,
      },
    });

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    if (req.user.role === 'admin' || task.created_by === req.user.id) {
      req.task = task;
      return next();
    }

    return res.status(403).json({ success: false, message: 'You can only modify tasks you created.' });
  } catch (err) {
    console.error('RBAC middleware error:', err.message);
    return res.status(500).json({ success: false, message: 'Permission check failed.' });
  }
};

module.exports = { requireRole, canModifyTask };

const { ActivityLog } = require('../models');

// Write an activity log entry - never crashes the main flow
const log = async ({ action, user_id, task_id = null, organization_id, metadata = {} }) => {
  try {
    await ActivityLog.create({ action, user_id, task_id, organization_id, metadata });
  } catch (err) {
    console.error('Activity log write failed:', err.message);
  }
};

module.exports = { log };

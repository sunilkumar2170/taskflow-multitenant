const Organization = require('./orgModel');
const User = require('./userModel');
const Task = require('./taskModel');
const ActivityLog = require('./logModel');

// Organization <-> User
Organization.hasMany(User, { foreignKey: 'organization_id', as: 'members' });
User.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });

// Organization <-> Task
Organization.hasMany(Task, { foreignKey: 'organization_id', as: 'tasks' });
Task.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });

// User <-> Task (creator)
User.hasMany(Task, { foreignKey: 'created_by', as: 'createdTasks' });
Task.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// User <-> Task (assignee)
User.hasMany(Task, { foreignKey: 'assigned_to', as: 'assignedTasks' });
Task.belongsTo(User, { foreignKey: 'assigned_to', as: 'assignee' });

// Organization <-> ActivityLog
Organization.hasMany(ActivityLog, { foreignKey: 'organization_id', as: 'logs' });
ActivityLog.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });

// User <-> ActivityLog
User.hasMany(ActivityLog, { foreignKey: 'user_id', as: 'activities' });
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Task <-> ActivityLog
Task.hasMany(ActivityLog, { foreignKey: 'task_id', as: 'logs' });
ActivityLog.belongsTo(Task, { foreignKey: 'task_id', as: 'task' });

module.exports = { Organization, User, Task, ActivityLog };

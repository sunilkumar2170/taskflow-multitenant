const { Task, User } = require('../models');
const { log } = require('../utils/logger');
const { Op } = require('sequelize');

// Sanitize date - return null if empty or invalid
const sanitizeDate = (date) => {
  if (!date || date === '' || date === 'Invalid date') return null;
  const d = new Date(date);
  return isNaN(d.getTime()) ? null : date;
};

const getTasks = async ({ organization_id, user_id, role, status, priority, search, page = 1, limit = 20 }) => {
  const where = { organization_id };

  // Members only see their own tasks
  if (role === 'member') {
    where.created_by = user_id;
  }

  if (status) where.status = status;
  if (priority) where.priority = priority;

  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);

  const { count, rows } = await Task.findAndCountAll({
    where,
    include: [
      { model: User, as: 'creator', attributes: ['id', 'name', 'avatar'] },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'avatar'], required: false },
    ],
    order: [['createdAt', 'DESC']],
    limit: parseInt(limit),
    offset,
  });

  return {
    tasks: rows,
    total: count,
    page: parseInt(page),
    totalPages: Math.ceil(count / parseInt(limit)),
  };
};

const createTask = async ({ title, description, status, priority, due_date, assigned_to, user }) => {
  const task = await Task.create({
    title,
    description: description || null,
    status: status || 'todo',
    priority: priority || 'medium',
    due_date: sanitizeDate(due_date),
    assigned_to: assigned_to || null,
    created_by: user.id,
    organization_id: user.organization_id,
  });

  await log({
    action: 'task_created',
    user_id: user.id,
    task_id: task.id,
    organization_id: user.organization_id,
    metadata: { taskTitle: task.title },
  });

  return task;
};

const updateTask = async ({ task, updates, userId }) => {
  const oldStatus = task.status;

  await task.update({
    ...updates,
    due_date: sanitizeDate(updates.due_date),
    assigned_to: updates.assigned_to || null,
  });

  await log({
    action: 'task_updated',
    user_id: userId,
    task_id: task.id,
    organization_id: task.organization_id,
    metadata: { taskTitle: task.title, oldStatus, newStatus: task.status },
  });

  return task;
};

const deleteTask = async ({ task, userId }) => {
  await log({
    action: 'task_deleted',
    user_id: userId,
    task_id: task.id,
    organization_id: task.organization_id,
    metadata: { taskTitle: task.title },
  });

  await task.destroy();
};

const getStats = async ({ organization_id, user_id, role }) => {
  const where = { organization_id };
  if (role === 'member') where.created_by = user_id;

  const [total, completed, inProgress, highPriority] = await Promise.all([
    Task.count({ where }),
    Task.count({ where: { ...where, status: 'done' } }),
    Task.count({ where: { ...where, status: 'in-progress' } }),
    Task.count({ where: { ...where, priority: 'high', status: { [Op.ne]: 'done' } } }),
  ]);

  return {
    total,
    completed,
    inProgress,
    highPriority,
    pending: total - completed,
  };
};

module.exports = { getTasks, createTask, updateTask, deleteTask, getStats };

const { validationResult } = require('express-validator');
const taskService = require('../services/taskService');

const getTasks = async (req, res) => {
  try {
    const { status, priority, search, page, limit } = req.query;
    const result = await taskService.getTasks({
      organization_id: req.user.organization_id,
      user_id: req.user.id,
      role: req.user.role,
      status, priority, search, page, limit,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error('getTasks error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch tasks.' });
  }
};

const getStats = async (req, res) => {
  try {
    const result = await taskService.getStats({
      organization_id: req.user.organization_id,
      user_id: req.user.id,
      role: req.user.role,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    console.error('getStats error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
  }
};

const getTask = async (req, res) => {
  res.status(200).json({ success: true, data: req.task });
};

const createTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, status, priority, due_date, assigned_to } = req.body;
    const task = await taskService.createTask({
      title, description, status, priority, due_date, assigned_to,
      user: req.user,
    });

    res.status(201).json({ success: true, message: 'Task created.', data: task });
  } catch (err) {
    console.error('createTask error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to create task.' });
  }
};

const updateTask = async (req, res) => {
  try {
    const { title, description, status, priority, due_date, assigned_to } = req.body;
    const task = await taskService.updateTask({
      task: req.task,
      updates: { title, description, status, priority, due_date, assigned_to },
      userId: req.user.id,
    });
    res.status(200).json({ success: true, message: 'Task updated.', data: task });
  } catch (err) {
    console.error('updateTask error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update task.' });
  }
};

const deleteTask = async (req, res) => {
  try {
    await taskService.deleteTask({ task: req.task, userId: req.user.id });
    res.status(200).json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    console.error('deleteTask error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to delete task.' });
  }
};

module.exports = { getTasks, getStats, getTask, createTask, updateTask, deleteTask };

const express = require('express');
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authMiddleware');
const { canModifyTask } = require('../middleware/rbacMiddleware');

const router = express.Router();

// All task routes require authentication
router.use(authenticate);

// Stats must be before /:id to avoid conflict
router.get('/stats', taskController.getStats);

// List tasks with optional filters
router.get('/', taskController.getTasks);

// Create task
router.post('/', [
  body('title').trim().isLength({ min: 2 }).withMessage('Title must be at least 2 characters'),
  body('status').optional().isIn(['todo', 'in-progress', 'reviewing', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
], taskController.createTask);

// Single task - RBAC check runs first
router.get('/:id', canModifyTask, taskController.getTask);
router.put('/:id', canModifyTask, taskController.updateTask);
router.delete('/:id', canModifyTask, taskController.deleteTask);

module.exports = router;

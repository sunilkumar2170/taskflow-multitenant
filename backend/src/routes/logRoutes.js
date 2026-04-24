const express = require('express');
const { ActivityLog, User, Task } = require('../models');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await ActivityLog.findAndCountAll({
      where: { organization_id: req.user.organization_id },
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'avatar'] },
        { model: Task, as: 'task', attributes: ['id', 'title'], required: false },
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset,
    });

    res.status(200).json({
      success: true,
      data: { logs: rows, total: count, page: parseInt(page) },
    });
  } catch (err) {
    console.error('getLogs error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch activity logs.' });
  }
});

module.exports = router;

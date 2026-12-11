const express = require('express');
const { body } = require('express-validator');
const { getTasks, getTask, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { requireAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.route('/')
  .get(getTasks)
  .post(
    [
      body('title').notEmpty().withMessage('Title is required').trim(),
      body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Invalid status'),
      body('dueDate').optional().isISO8601().withMessage('Invalid date format')
    ],
    validateRequest,
    createTask
  );

router.route('/:id')
  .get(getTask)
  .put(
    [
      body('title').optional().notEmpty().withMessage('Title cannot be empty').trim(),
      body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'DONE']).withMessage('Invalid status'),
      body('dueDate').optional().isISO8601().withMessage('Invalid date format')
    ],
    validateRequest,
    updateTask
  )
  .delete(deleteTask);

module.exports = router;

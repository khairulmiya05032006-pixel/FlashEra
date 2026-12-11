const express = require('express');
const { body } = require('express-validator');
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent } = require('../controllers/calendarController');
const { requireAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.route('/')
  .get(getEvents)
  .post(
    [
      body('title').notEmpty().withMessage('Title is required').trim(),
      body('startDate').isISO8601().withMessage('Valid start date is required'),
      body('endDate').isISO8601().withMessage('Valid end date is required'),
      body('isAllDay').optional().isBoolean()
    ],
    validateRequest,
    createEvent
  );

router.route('/:id')
  .get(getEvent)
  .put(
    [
      body('title').optional().notEmpty().withMessage('Title cannot be empty').trim(),
      body('startDate').optional().isISO8601().withMessage('Valid start date is required'),
      body('endDate').optional().isISO8601().withMessage('Valid end date is required'),
      body('isAllDay').optional().isBoolean()
    ],
    validateRequest,
    updateEvent
  )
  .delete(deleteEvent);

module.exports = router;

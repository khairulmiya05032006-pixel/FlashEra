const express = require('express');
const { body } = require('express-validator');
const { getMeetings, getMeeting, createMeeting, updateMeeting, deleteMeeting, getIceServers, validateRoom } = require('../controllers/meetingController');
const { requireAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.get('/ice-servers', getIceServers);
router.get('/validate/:roomCode', validateRoom);

router.route('/')
  .get(getMeetings)
  .post(
    [
      body('title').notEmpty().withMessage('Title is required').trim(),
      body('scheduledAt').optional().isISO8601().withMessage('Invalid date format')
    ],
    validateRequest,
    createMeeting
  );

router.route('/:id')
  .get(getMeeting)
  .put(
    [
      body('title').optional().notEmpty().withMessage('Title cannot be empty').trim(),
      body('status').optional().isIn(['SCHEDULED', 'ACTIVE', 'COMPLETED']).withMessage('Invalid status')
    ],
    validateRequest,
    updateMeeting
  )
  .delete(deleteMeeting);

module.exports = router;

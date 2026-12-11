const express = require('express');
const { body } = require('express-validator');
const { getNotes, getNote, createNote, updateNote, deleteNote } = require('../controllers/noteController');
const { requireAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.route('/')
  .get(getNotes)
  .post(
    [
      body('title').notEmpty().withMessage('Title is required').trim(),
      body('color').optional().isString()
    ],
    validateRequest,
    createNote
  );

router.route('/:id')
  .get(getNote)
  .put(
    [
      body('title').optional().notEmpty().withMessage('Title cannot be empty').trim(),
      body('color').optional().isString()
    ],
    validateRequest,
    updateNote
  )
  .delete(deleteNote);

module.exports = router;

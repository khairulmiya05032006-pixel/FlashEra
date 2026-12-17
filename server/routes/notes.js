const express = require('express');
const { body } = require('express-validator');
const { 
  getNotes, 
  getNote, 
  createNote, 
  updateNote, 
  duplicateNote, 
  deleteNote 
} = require('../controllers/noteController');
const { requireAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.use(requireAuth);

router.route('/')
  .get(getNotes)
  .post(
    [
      body('title').optional().trim(),
      body('color').optional().isString(),
      body('colorType').optional().isString(),
      body('isPinned').optional().isBoolean(),
      body('isArchived').optional().isBoolean(),
      body('tags').optional().isArray()
    ],
    validateRequest,
    createNote
  );

router.route('/:id/duplicate')
  .post(duplicateNote);

router.route('/:id')
  .get(getNote)
  .put(
    [
      body('title').optional().trim(),
      body('color').optional().isString(),
      body('colorType').optional().isString(),
      body('isPinned').optional().isBoolean(),
      body('isArchived').optional().isBoolean(),
      body('tags').optional().isArray()
    ],
    validateRequest,
    updateNote
  )
  .delete(deleteNote);

module.exports = router;

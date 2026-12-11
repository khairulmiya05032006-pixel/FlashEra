const express = require('express');
const { 
  summarizeNote, 
  improveWriting, 
  extractTasks, 
  generateTitle, 
  continueWriting, 
  meetingActionItems, 
  summarizeDocument 
} = require('../controllers/aiController');
const { requireAuth } = require('../middleware/auth');
const { aiUserLimiter, aiGlobalLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(requireAuth);
router.use(aiGlobalLimiter);
router.use(aiUserLimiter);

router.post('/summarize', summarizeNote);
router.post('/improve', improveWriting);
router.post('/extract-tasks', extractTasks);
router.post('/generate-title', generateTitle);
router.post('/continue', continueWriting);
router.post('/meeting-action-items', meetingActionItems);
router.post('/summarize-document', summarizeDocument);

module.exports = router;

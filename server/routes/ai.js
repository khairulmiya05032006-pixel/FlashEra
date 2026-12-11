const express = require('express');
const { summarizeNote, extractTasks } = require('../controllers/aiController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.post('/summarize', summarizeNote);
router.post('/extract-tasks', extractTasks);

module.exports = router;

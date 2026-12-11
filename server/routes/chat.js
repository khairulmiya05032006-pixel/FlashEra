const express = require('express');
const { 
  getConversations,
  createConversation,
  getConversation,
  updateConversation,
  deleteConversation,
  sendMessage,
  regenerateMessage,
  deleteLastMessage,
  searchConversations
} = require('../controllers/chatController');
const { requireAuth } = require('../middleware/auth');
const { chatUserLimiter } = require('../middleware/rateLimiter'); // Will create this

const router = express.Router();

router.use(requireAuth);

router.get('/conversations/search', searchConversations);
router.get('/conversations', getConversations);
router.post('/conversations', createConversation);
router.get('/conversations/:id', getConversation);
router.patch('/conversations/:id', updateConversation);
router.delete('/conversations/:id', deleteConversation);

// We apply a strict rate limiter for generation endpoints
// But since they are unimplemented, standard limit is fine for now
router.post('/conversations/:id/messages', sendMessage);
router.post('/conversations/:id/regenerate', regenerateMessage);
router.delete('/conversations/:id/messages/:messageId', deleteLastMessage);

module.exports = router;

const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    default: 'New chat',
    maxLength: 80
  },
  systemPrompt: {
    type: String,
    default: null,
    maxLength: 2000
  },
  model: {
    type: String,
    enum: ['fast', 'deep'],
    default: 'fast'
  },
  temperature: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.7
  },
  isArchived: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

conversationSchema.index({ userId: 1, updatedAt: -1 });
conversationSchema.index({ userId: 1, isArchived: 1 });

module.exports = mongoose.model('Conversation', conversationSchema);

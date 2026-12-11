const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  conversationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Conversation',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true
  },
  content: {
    type: String,
    required: true,
    maxLength: 20000
  },
  attachments: [{
    type: {
      type: String,
      enum: ['NOTE', 'MEETING', 'TASK', 'DOCUMENT'],
      required: true
    },
    id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    title: {
      type: String,
      required: true
    }
  }],
  model: {
    type: String,
    default: null
  },
  tokens: {
    input: { type: Number },
    output: { type: Number }
  },
  interrupted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

chatMessageSchema.index({ conversationId: 1, createdAt: 1 });
chatMessageSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);

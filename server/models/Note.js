const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Note title is required'],
    trim: true,
  },
  content: {
    type: String, // Sanitized HTML
    default: '',
  },
  colorType: {
    type: String,
    enum: ['PRESET', 'CUSTOM'],
    default: 'PRESET',
  },
  color: {
    type: String,
    default: 'MIDNIGHT_INDIGO', // Theme identifier or validated hex
  },
  isPinned: {
    type: Boolean,
    default: false,
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
  tags: [{
    type: String,
    trim: true,
  }],
}, {
  timestamps: true,
});

// Text index for global search
noteSchema.index({ title: 'text', content: 'text' });
// Performance indexes
noteSchema.index({ userId: 1, isPinned: -1, updatedAt: -1 });
noteSchema.index({ userId: 1, isArchived: 1 });

module.exports = mongoose.model('Note', noteSchema);

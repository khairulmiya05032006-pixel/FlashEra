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
    type: String, // Will contain sanitized HTML
    default: '',
  },
  color: {
    type: String,
    default: 'default', // e.g. default, red, blue, green, yellow
  }
}, {
  timestamps: true,
});

// Text index for global search
noteSchema.index({ title: 'text', content: 'text' });
// Performance indexes
noteSchema.index({ userId: 1, updatedAt: -1 });

module.exports = mongoose.model('Note', noteSchema);

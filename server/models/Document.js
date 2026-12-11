const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null,
  },
  title: {
    type: String,
    trim: true,
  },
  originalName: {
    type: String,
    required: true,
    trim: true,
  },
  storedName: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    required: true,
  },
  fileType: {
    type: String,
    default: 'OTHER'
  },
  tags: [String]
}, {
  timestamps: true,
});

documentSchema.index({ originalName: 'text', title: 'text' });

module.exports = mongoose.model('Document', documentSchema);

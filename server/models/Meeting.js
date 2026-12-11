const mongoose = require('mongoose');
const crypto = require('crypto');

const meetingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Meeting title is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  scheduledAt: {
    type: Date,
  },
  roomCode: {
    type: String,
    unique: true,
    default: () => crypto.randomBytes(4).toString('hex'),
  },
  status: {
    type: String,
    enum: ['SCHEDULED', 'ACTIVE', 'COMPLETED'],
    default: 'SCHEDULED',
  }
}, {
  timestamps: true,
});

// Text index for global search
meetingSchema.index({ title: 'text', description: 'text' });
// Performance indexes
meetingSchema.index({ userId: 1, scheduledAt: 1 });

// Hide internal roomCode and expose meetingCode
meetingSchema.virtual('meetingCode').get(function () {
  return this.roomCode;
});

meetingSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret.roomCode;
    return ret;
  },
});

module.exports = mongoose.model('Meeting', meetingSchema);

const mongoose = require('mongoose');

const calendarEventSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
    default: '',
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  isAllDay: {
    type: Boolean,
    default: false,
  },
  category: {
    type: String,
    default: 'Work',
  },
  location: {
    type: String,
    default: '',
  },
  meetingLink: {
    type: String,
    default: '',
  },
  linkedMeetingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meeting',
  }
}, {
  timestamps: true,
});

// Text index for global search
calendarEventSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('CalendarEvent', calendarEventSchema);

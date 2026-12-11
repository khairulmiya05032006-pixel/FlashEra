const mongoose = require('mongoose');

const meetingMemberSchema = new mongoose.Schema({
  meetingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Meeting', required: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  joinedAt:  { type: Date, default: Date.now },
  role: { type: String, enum: ['HOST','CO_HOST','PARTICIPANT'], default: 'PARTICIPANT' },
  leftAt:   { type: Date },
  isBlocked:{ type: Boolean, default: false },
  socketId: { type: String },
  isMuted:   { type: Boolean, default: false },
  isVideoOff:{ type: Boolean, default: false },
  isScreenSharing: { type: Boolean, default: false }
});
// Unique index for each user in a meeting
meetingMemberSchema.index({ meetingId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('MeetingMember', meetingMemberSchema);

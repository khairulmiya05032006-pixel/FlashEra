const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
  },
  passwordHash: {
    type: String
  },
  avatar: {
    type: String,
    default: ''
  },
  username: {
    type: String,
    trim: true,
    default: ''
  },
  phone: {
    type: String,
    default: ''
  },
  jobTitle: {
    type: String,
    default: ''
  },
  country: {
    type: String,
    default: 'United States'
  },
  bio: {
    type: String,
    default: ''
  },
  preferences: {
    theme: {
      type: String,
      enum: ['dark', 'light', 'system'],
      default: 'dark'
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: false },
      summary: { type: Boolean, default: true },
      updates: { type: Boolean, default: true }
    },
    ai: {
      pro: { type: Boolean, default: true },
      deep: { type: Boolean, default: false },
      write: { type: Boolean, default: true },
      instructions: { type: String, default: '' }
    },
    integrations: {
      googleCalendar: { type: Boolean, default: true },
      googleDrive: { type: Boolean, default: false },
      slack: { type: Boolean, default: false }
    }
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);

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
    // not strictly required if we have legacy users
  },
  passwordHash: {
    type: String
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);

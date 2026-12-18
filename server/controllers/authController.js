const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { clearSessionCookie } = require('../config/session');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already in use' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    // Set session
    req.session.userId = user._id;

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.passwordHash;
    safeUser.id = user._id;

    res.status(201).json({
      success: true,
      data: safeUser
    });
  } catch (error) {
    console.error(`[Auth Register Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Verify password (support legacy passwordHash field from older schemas)
    const storedHash = user.password || user.passwordHash;
    if (!storedHash) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, storedHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Set session
    req.session.userId = user._id;

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.passwordHash;
    safeUser.id = user._id;

    res.status(200).json({
      success: true,
      data: safeUser
    });
  } catch (error) {
    console.error(`[Auth Login Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(`[Auth Logout Error]: ${err.message}`);
      return res.status(500).json({ success: false, message: 'Could not log out' });
    }
    
    clearSessionCookie(res);
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  });
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const safeUser = user.toObject();
    safeUser.id = user._id;
    res.status(200).json({ success: true, data: safeUser });
  } catch (error) {
    console.error(`[Auth GetMe Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = {
  register,
  login,
  logout,
  getMe
};

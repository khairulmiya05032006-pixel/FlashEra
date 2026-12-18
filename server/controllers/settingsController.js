const User = require('../models/User');
const Task = require('../models/Task');
const Note = require('../models/Note');
const CalendarEvent = require('../models/CalendarEvent');
const Document = require('../models/Document');
const Notification = require('../models/Notification');
const bcrypt = require('bcryptjs');
const { clearSessionCookie } = require('../config/session');

// Get all settings for current user
const getSettings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password -passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Calculate real storage stats
    const documents = await Document.find({ userId: req.user._id }, 'size fileType');
    const totalDocBytes = documents.reduce((acc, doc) => acc + (doc.size || 0), 0);
    const taskCount = await Task.countDocuments({ userId: req.user._id });
    const noteCount = await Note.countDocuments({ userId: req.user._id });

    const safeUser = user.toObject();
    safeUser.id = user._id;

    res.status(200).json({
      success: true,
      data: {
        user: safeUser,
        storage: {
          usedBytes: totalDocBytes,
          totalBytes: 10 * 1024 * 1024 * 1024, // 10 GB
          docCount: documents.length,
          taskCount,
          noteCount,
        }
      }
    });
  } catch (error) {
    console.error(`[Settings GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving settings' });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { name, username, phone, jobTitle, country, bio, avatar } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name.trim();
    if (username !== undefined) updateData.username = username.trim();
    if (phone !== undefined) updateData.phone = phone.trim();
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle.trim();
    if (country !== undefined) updateData.country = country.trim();
    if (bio !== undefined) updateData.bio = bio.trim();
    if (avatar !== undefined) updateData.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password -passwordHash');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const safeUser = user.toObject();
    safeUser.id = user._id;

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: safeUser
    });
  } catch (error) {
    console.error(`[Settings Profile Error]: ${error.message}`);
    res.status(500).json({ success: false, message: error.message || 'Server error updating profile' });
  }
};

// Update password
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const storedHash = user.password || user.passwordHash;
    if (storedHash) {
      const isMatch = await bcrypt.compare(currentPassword, storedHash);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: 'Incorrect current password' });
      }
    }

    // Hash and update
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    user.passwordHash = hashedPassword;
    await user.save();

    res.status(200).json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error(`[Settings Password Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating password' });
  }
};

// Update preferences (notifications, ai, integrations, theme)
const updatePreferences = async (req, res) => {
  try {
    const { notifications, ai, integrations, theme } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!user.preferences) {
      user.preferences = {};
    }

    if (theme) user.preferences.theme = theme;
    if (notifications) {
      user.preferences.notifications = {
        ...user.preferences.notifications,
        ...notifications
      };
    }
    if (ai) {
      user.preferences.ai = {
        ...user.preferences.ai,
        ...ai
      };
    }
    if (integrations) {
      user.preferences.integrations = {
        ...user.preferences.integrations,
        ...integrations
      };
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Preferences saved successfully',
      data: user.preferences
    });
  } catch (error) {
    console.error(`[Settings Preferences Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating preferences' });
  }
};

// Export user data as JSON
const exportUserData = async (req, res) => {
  try {
    const userId = req.user._id;
    const [user, tasks, notes, events, documents] = await Promise.all([
      User.findById(userId).select('-password -passwordHash'),
      Task.find({ userId }),
      Note.find({ userId }),
      CalendarEvent.find({ userId }),
      Document.find({ userId }).select('-storedName')
    ]);

    const exportBundle = {
      version: '2.4.0',
      exportedAt: new Date().toISOString(),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        jobTitle: user.jobTitle,
        country: user.country,
        bio: user.bio,
      },
      tasks,
      notes,
      calendarEvents: events,
      documents
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=flashera-export-${Date.now()}.json`);
    res.status(200).json(exportBundle);
  } catch (error) {
    console.error(`[Settings Export Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error exporting data' });
  }
};

// Clear workspace data (tasks, notes, events, documents)
const clearWorkspaceData = async (req, res) => {
  try {
    const userId = req.user._id;
    await Promise.all([
      Task.deleteMany({ userId }),
      Note.deleteMany({ userId }),
      CalendarEvent.deleteMany({ userId }),
      Document.deleteMany({ userId }),
      Notification.deleteMany({ userId })
    ]);

    res.status(200).json({ success: true, message: 'All workspace data cleared successfully' });
  } catch (error) {
    console.error(`[Settings Clear Data Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error clearing workspace data' });
  }
};

// Permanently delete user account
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id;

    // Delete all user related content
    await Promise.all([
      Task.deleteMany({ userId }),
      Note.deleteMany({ userId }),
      CalendarEvent.deleteMany({ userId }),
      Document.deleteMany({ userId }),
      Notification.deleteMany({ userId }),
      User.findByIdAndDelete(userId)
    ]);

    // Destroy session
    req.session.destroy((err) => {
      clearSessionCookie(res);
      return res.status(200).json({ success: true, message: 'Account deleted permanently' });
    });
  } catch (error) {
    console.error(`[Settings Delete Account Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error deleting account' });
  }
};

module.exports = {
  getSettings,
  updateProfile,
  updatePassword,
  updatePreferences,
  exportUserData,
  clearWorkspaceData,
  deleteAccount
};

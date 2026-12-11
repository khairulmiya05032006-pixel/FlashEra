const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    console.error(`[Notification GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true, data: notification });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Utility to create and push a notification internally from other controllers
const createNotification = async (req, userId, title, message, link = '') => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      message,
      link
    });
    
    // Emit via socket
    const io = req.app.get('io');
    if (io) {
      io.to(`user_${userId}`).emit('new-notification', notification);
    }
    
    return notification;
  } catch (error) {
    console.error(`[Push Notification Error]: ${error.message}`);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, createNotification };

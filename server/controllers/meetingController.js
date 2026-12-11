const Meeting = require('../models/Meeting');
const crypto = require('crypto');
const env = require('../config/environment');

const getMeetings = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id };

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    const meetings = await Meeting.find(query)
      .sort({ scheduledAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Meeting.countDocuments(query);

    res.status(200).json({
      success: true,
      data: meetings,
      pagination: { total, page, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error(`[Meeting GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving meetings' });
  }
};

const getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ _id: req.params.id, userId: req.user._id });
    if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });
    
    res.status(200).json({ success: true, data: meeting });
  } catch (error) {
    console.error(`[Meeting GET One Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving meeting' });
  }
};

const createMeeting = async (req, res) => {
  try {
    const { title, description, scheduledAt } = req.body;
    
    const roomCode = crypto.randomBytes(4).toString('hex');

    const meeting = await Meeting.create({
      userId: req.user._id,
      title,
      description,
      scheduledAt,
      roomCode,
      status: 'SCHEDULED'
    });

    const { createNotification } = require('./notificationController');
    await createNotification(
      req,
      req.user._id,
      'Meeting Scheduled',
      `You scheduled "${title}".`,
      `/meetings`
    );

    res.status(201).json({ success: true, data: meeting });
  } catch (error) {
    console.error(`[Meeting CREATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error creating meeting' });
  }
};

const updateMeeting = async (req, res) => {
  try {
    const { title, description, scheduledAt, status } = req.body;

    const meeting = await Meeting.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, description, scheduledAt, status },
      { new: true, runValidators: true }
    );

    if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });

    res.status(200).json({ success: true, data: meeting });
  } catch (error) {
    console.error(`[Meeting UPDATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating meeting' });
  }
};

const deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(`[Meeting DELETE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error deleting meeting' });
  }
};

// Endpoint to retrieve STUN/TURN configuration for the client securely
const getIceServers = (req, res) => {
  const iceServers = [];
  
  if (env.STUN_URL) {
    iceServers.push({ urls: env.STUN_URL });
  }
  
  if (env.TURN_URL && env.TURN_USERNAME && env.TURN_CREDENTIAL) {
    iceServers.push({
      urls: env.TURN_URL,
      username: env.TURN_USERNAME,
      credential: env.TURN_CREDENTIAL
    });
  }

  res.status(200).json({ success: true, data: iceServers });
};

// Check if room code is valid
const validateRoom = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const meeting = await Meeting.findOne({ roomCode });
    if (!meeting) return res.status(404).json({ success: false, message: 'Invalid room code' });
    
    res.status(200).json({ success: true, data: meeting });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error validating room' });
  }
};

module.exports = { getMeetings, getMeeting, createMeeting, updateMeeting, deleteMeeting, getIceServers, validateRoom };

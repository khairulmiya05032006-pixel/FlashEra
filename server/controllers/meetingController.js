const Meeting = require('../models/Meeting');
const MeetingMember = require('../models/MeetingMember');
const crypto = require('crypto');
const env = require('../config/environment');
// Get list of meetings with meetingCode alias
const getMeetings = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const memberMeetings = await MeetingMember.find({ userId: req.user._id }).distinct('meetingId');
    const query = {
      $or: [
        { userId: req.user._id },
        { _id: { $in: memberMeetings } }
      ]
    };

    if (req.query.search && req.query.search.trim()) {
      query.$text = { $search: req.query.search };
    }

    const meetings = await Meeting.find(query)
      .sort({ scheduledAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Meeting.countDocuments(query);

    res.status(200).json({
      success: true,
      data: meetings.map(m => {
        const { roomCode, ...rest } = m.toObject ? m.toObject() : m;
        return { meetingCode: roomCode, ...rest };
      }),
      pagination: { total, page, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error(`[Meeting GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving meetings' });
  }
};

// Get a single meeting
const getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findOne({ _id: req.params.id, userId: req.user._id });
    if (!meeting) return res.status(404).json({ success: false, message: 'Meeting not found' });

    const { roomCode, ...rest } = meeting.toObject ? meeting.toObject() : meeting;
    res.status(200).json({ success: true, data: { meetingCode: roomCode, ...rest } });
  } catch (error) {
    console.error(`[Meeting GET One Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving meeting' });
  }
};

// Create a new meeting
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
      `/meetings`,
      'meeting',
      'normal'
    );

    // Create MeetingMember record for host
    const MeetingMember = require('../models/MeetingMember');
    await MeetingMember.create({ meetingId: meeting._id, userId: req.user._id, role: 'HOST' });

    const { roomCode: rc, ...rest } = meeting.toObject ? meeting.toObject() : meeting;
    res.status(201).json({ success: true, data: { meetingCode: rc, ...rest } });
  } catch (error) {
    console.error(`[Meeting CREATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error creating meeting' });
  }
};

// Update an existing meeting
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

// Delete a meeting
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
  
  const stunUrl = env.STUN_URL || 'stun:stun.l.google.com:19302';
  iceServers.push({ urls: stunUrl });
  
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
    const { roomCode: paramRoomCode } = req.params;
    let meeting = await Meeting.findOne({ roomCode: paramRoomCode });
    if (!meeting) {
      const CalendarEvent = require('../models/CalendarEvent');
      const calEvent = await CalendarEvent.findOne({ meetingLink: { $regex: paramRoomCode } });
      
      meeting = await Meeting.create({
        userId: calEvent ? calEvent.userId : req.user._id,
        title: calEvent ? calEvent.title : 'Instant Meeting',
        description: calEvent ? calEvent.description : '',
        roomCode: paramRoomCode,
        status: 'ACTIVE'
      });
    }

    // Get active participants currently in this meeting
    const activeMembers = await MeetingMember.find({
      meetingId: meeting._id,
      leftAt: null,
      isBlocked: false,
      socketId: { $ne: null }
    }).populate('userId', 'name email');

    const participants = activeMembers.map(m => ({
      userId: m.userId?._id || m.userId,
      name: m.userId?.name || 'Participant',
      role: m.role,
    }));

    const { roomCode, ...rest } = meeting.toObject ? meeting.toObject() : meeting;
    res.status(200).json({
      success: true,
      data: {
        meetingCode: roomCode,
        ...rest,
        participants
      }
    });
  } catch (error) {
    console.error('[validateRoom Error]:', error.message);
    res.status(500).json({ success: false, message: 'Server error validating room' });
  }
};

module.exports = { getMeetings, getMeeting, createMeeting, updateMeeting, deleteMeeting, getIceServers, validateRoom };

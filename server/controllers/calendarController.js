const CalendarEvent = require('../models/CalendarEvent');

const getEvents = async (req, res) => {
  try {
    const query = { userId: req.user._id };

    // Range filtering for calendar views (month/week)
    if (req.query.start && req.query.end) {
      query.startDate = { $gte: new Date(req.query.start) };
      query.endDate = { $lte: new Date(req.query.end) };
    }

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    const events = await CalendarEvent.find(query).sort({ startDate: 1 });

    res.status(200).json({ success: true, data: events });
  } catch (error) {
    console.error(`[Calendar GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving events' });
  }
};

const getEvent = async (req, res) => {
  try {
    const event = await CalendarEvent.findOne({ _id: req.params.id, userId: req.user._id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    console.error(`[Calendar GET One Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving event' });
  }
};

const createEvent = async (req, res) => {
  try {
    const { title, description, startDate, endDate, isAllDay, linkedMeetingId, category, location, meetingLink } = req.body;
    
    const event = await CalendarEvent.create({
      userId: req.user._id,
      title,
      description,
      startDate,
      endDate,
      isAllDay,
      category,
      location,
      meetingLink,
      linkedMeetingId
    });

    const { createNotification } = require('./notificationController');
    createNotification(req, req.user._id, 'Upcoming event', `"${event.title}" was added to your calendar.`, '/calendar', 'calendar', 'normal').catch(() => {});

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    console.error(`[Calendar CREATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error creating event' });
  }
};

const updateEvent = async (req, res) => {
  try {
    const { title, description, startDate, endDate, isAllDay, linkedMeetingId, category, location, meetingLink } = req.body;

    const event = await CalendarEvent.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, description, startDate, endDate, isAllDay, category, location, meetingLink, linkedMeetingId },
      { new: true, runValidators: true }
    );

    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    res.status(200).json({ success: true, data: event });
  } catch (error) {
    console.error(`[Calendar UPDATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating event' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await CalendarEvent.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(`[Calendar DELETE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error deleting event' });
  }
};

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent };

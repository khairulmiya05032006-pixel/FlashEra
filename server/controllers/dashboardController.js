const Task = require('../models/Task');
const Note = require('../models/Note');
const CalendarEvent = require('../models/CalendarEvent');
const Meeting = require('../models/Meeting');

const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // 1. Task Metrics
    const tasks = await Task.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const taskMetrics = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    tasks.forEach(t => { taskMetrics[t._id] = t.count; });

    // 2. Recent Notes (last 5)
    const recentNotes = await Note.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('title color updatedAt');

    // 3. Upcoming Events & Meetings (today onwards, limit 5)
    const upcomingEvents = await CalendarEvent.find({
      userId,
      startDate: { $gte: now }
    })
      .sort({ startDate: 1 })
      .limit(5)
      .select('title startDate endDate isAllDay');

    res.status(200).json({
      success: true,
      data: {
        taskMetrics,
        recentNotes,
        upcomingEvents
      }
    });
  } catch (error) {
    console.error(`[Dashboard GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving dashboard data' });
  }
};

module.exports = { getDashboardData };

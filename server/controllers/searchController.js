const Task = require('../models/Task');
const Note = require('../models/Note');
const Meeting = require('../models/Meeting');
const Document = require('../models/Document');

const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      return res.status(200).json({ success: true, data: { tasks: [], notes: [], meetings: [], documents: [] } });
    }

    const query = { userId: req.user._id, $text: { $search: q } };
    const textScore = { score: { $meta: 'textScore' } };

    const [tasks, notes, meetings, documents] = await Promise.all([
      Task.find(query, textScore).sort({ score: { $meta: 'textScore' } }).limit(10),
      Note.find(query, textScore).sort({ score: { $meta: 'textScore' } }).limit(10),
      Meeting.find(query, textScore).sort({ score: { $meta: 'textScore' } }).limit(10),
      Document.find(query, textScore).sort({ score: { $meta: 'textScore' } }).limit(10)
    ]);

    res.status(200).json({
      success: true,
      data: { tasks, notes, meetings, documents }
    });
  } catch (error) {
    console.error(`[Search Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error during global search' });
  }
};

module.exports = { globalSearch };

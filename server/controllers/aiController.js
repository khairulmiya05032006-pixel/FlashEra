const aiService = require('../services/aiService');
const Note = require('../models/Note');

const summarizeNote = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Content is required for summarization.' });

    const summary = await aiService.summarizeContent(content);
    res.status(200).json({ success: true, data: summary });
  } catch (error) {
    console.error(`[AI Summarize Error]: ${error.message}`);
    res.status(500).json({ success: false, message: error.message || 'Server error during summarization' });
  }
};

const extractTasks = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Content is required for task extraction.' });

    const tasks = await aiService.extractTasks(content);
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    console.error(`[AI Extract Error]: ${error.message}`);
    res.status(500).json({ success: false, message: error.message || 'Server error during extraction' });
  }
};

module.exports = { summarizeNote, extractTasks };

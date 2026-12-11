const Note = require('../models/Note');
const sanitizeHtml = require('sanitize-html');

const sanitizeOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'u', 's']),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    '*': ['style', 'class'],
    'img': ['src', 'alt', 'width', 'height']
  }
};

const getNotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id };

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    const notes = await Note.find(query)
      .sort({ updatedAt: -1 }) // Notes usually ordered by recently updated
      .skip(skip)
      .limit(limit);

    const total = await Note.countDocuments(query);

    res.status(200).json({
      success: true,
      data: notes,
      pagination: { total, page, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error(`[Note GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving notes' });
  }
};

const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });
    
    res.status(200).json({ success: true, data: note });
  } catch (error) {
    console.error(`[Note GET One Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving note' });
  }
};

const createNote = async (req, res) => {
  try {
    const { title, content, color } = req.body;
    
    const sanitizedContent = content ? sanitizeHtml(content, sanitizeOptions) : '';

    const note = await Note.create({
      userId: req.user._id,
      title,
      content: sanitizedContent,
      color
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    console.error(`[Note CREATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error creating note' });
  }
};

const updateNote = async (req, res) => {
  try {
    const { title, content, color } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (color !== undefined) updateData.color = color;
    if (content !== undefined) updateData.content = sanitizeHtml(content, sanitizeOptions);

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );

    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    console.error(`[Note UPDATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating note' });
  }
};

const deleteNote = async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!note) return res.status(404).json({ success: false, message: 'Note not found' });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(`[Note DELETE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error deleting note' });
  }
};

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote };

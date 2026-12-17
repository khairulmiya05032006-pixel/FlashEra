const Note = require('../models/Note');
const sanitizeHtml = require('sanitize-html');

const sanitizeOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'u', 's', 'blockquote', 'code', 'pre', 'span']),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    '*': ['style', 'class'],
    'img': ['src', 'alt', 'width', 'height']
  }
};

const HEX_COLOR_REGEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

const getNotes = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id };

    // Filter handling
    const filter = req.query.filter || 'all';
    if (filter === 'pinned') {
      query.isPinned = true;
      query.isArchived = { $ne: true };
    } else if (filter === 'archived') {
      query.isArchived = true;
    } else {
      // By default ('all' or 'recent'), hide archived notes
      query.isArchived = { $ne: true };
    }

    if (req.query.tag) {
      query.tags = req.query.tag;
    }

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Pinned notes appear first, then sorted by recently updated
    const notes = await Note.find(query)
      .sort({ isPinned: -1, updatedAt: -1 })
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
    const { title, content, color, colorType, isPinned, isArchived, tags } = req.body;
    
    const sanitizedContent = content ? sanitizeHtml(content, sanitizeOptions) : '';

    let validatedColor = color || 'MIDNIGHT_INDIGO';
    let validatedColorType = colorType === 'CUSTOM' ? 'CUSTOM' : 'PRESET';

    if (validatedColorType === 'CUSTOM' && !HEX_COLOR_REGEX.test(validatedColor)) {
      validatedColor = '#171A38';
      validatedColorType = 'PRESET';
    }

    const note = await Note.create({
      userId: req.user._id,
      title: title || 'Untitled Note',
      content: sanitizedContent,
      color: validatedColor,
      colorType: validatedColorType,
      isPinned: Boolean(isPinned),
      isArchived: Boolean(isArchived),
      tags: Array.isArray(tags) ? tags : []
    });

    try {
      const { createNotification } = require('./notificationController');
      createNotification(req, req.user._id, 'Note saved', `"${note.title || 'Untitled Note'}" was saved.`, `/notes/${note._id}`, 'note', 'normal').catch(() => {});
    } catch (e) {
      // Non-blocking
    }

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    console.error(`[Note CREATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error creating note' });
  }
};

const updateNote = async (req, res) => {
  try {
    const { title, content, color, colorType, isPinned, isArchived, tags } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = sanitizeHtml(content, sanitizeOptions);
    if (isPinned !== undefined) updateData.isPinned = Boolean(isPinned);
    if (isArchived !== undefined) updateData.isArchived = Boolean(isArchived);
    if (tags !== undefined && Array.isArray(tags)) updateData.tags = tags;

    if (color !== undefined) {
      let validatedColor = color;
      let validatedColorType = colorType === 'CUSTOM' ? 'CUSTOM' : 'PRESET';

      if (validatedColorType === 'CUSTOM' && !HEX_COLOR_REGEX.test(validatedColor)) {
        validatedColor = '#171A38';
        validatedColorType = 'PRESET';
      }
      updateData.color = validatedColor;
      updateData.colorType = validatedColorType;
    }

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

const duplicateNote = async (req, res) => {
  try {
    const existing = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!existing) return res.status(404).json({ success: false, message: 'Note not found' });

    const duplicated = await Note.create({
      userId: req.user._id,
      title: `${existing.title} (Copy)`,
      content: existing.content,
      color: existing.color,
      colorType: existing.colorType,
      isPinned: false,
      isArchived: false,
      tags: existing.tags || []
    });

    res.status(201).json({ success: true, data: duplicated });
  } catch (error) {
    console.error(`[Note DUPLICATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error duplicating note' });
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

module.exports = { getNotes, getNote, createNote, updateNote, duplicateNote, deleteNote };

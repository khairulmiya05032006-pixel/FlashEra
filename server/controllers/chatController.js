const Conversation = require('../models/Conversation');
const ChatMessage = require('../models/ChatMessage');

exports.getConversations = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const conversations = await Conversation.find({ userId: req.user._id, isArchived: false })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);
      
    const total = await Conversation.countDocuments({ userId: req.user._id, isArchived: false });

    res.status(200).json({ success: true, data: { conversations, pagination: { page, totalPages: Math.ceil(total / limit), total } } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving conversations.' });
  }
};

exports.searchConversations = async (req, res) => {
  try {
    const q = req.query.q || '';
    if (!q) return res.status(400).json({ success: false, message: 'Query is required.' });

    const conversations = await Conversation.find({ 
      userId: req.user._id, 
      isArchived: false,
      title: { $regex: q, $options: 'i' }
    }).sort({ updatedAt: -1 }).limit(20);

    res.status(200).json({ success: true, data: { conversations } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error searching conversations.' });
  }
};

exports.createConversation = async (req, res) => {
  try {
    const { title } = req.body;
    const conversation = await Conversation.create({
      userId: req.user._id,
      title: title || 'New chat'
    });
    res.status(201).json({ success: true, data: { conversation } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error creating conversation.' });
  }
};

exports.getConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({ _id: req.params.id, userId: req.user._id });
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found.' });

    const messages = await ChatMessage.find({ conversationId: conversation._id })
      .sort({ createdAt: 1 })
      .limit(100);

    res.status(200).json({ success: true, data: { conversation, messages } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving conversation.' });
  }
};

exports.updateConversation = async (req, res) => {
  try {
    const { title, systemPrompt, model, temperature, autoTitle } = req.body;
    
    // We'll skip actual AI generation for autoTitle in Phase C2, just placeholder it or do simple logic.
    // The spec says autoTitle triggers a Gemini call. We can mock it or leave it as TODO for C3.
    let updateFields = {};
    if (title !== undefined) updateFields.title = title;
    if (systemPrompt !== undefined) updateFields.systemPrompt = systemPrompt;
    if (model !== undefined) updateFields.model = model;
    if (temperature !== undefined) updateFields.temperature = temperature;

    if (autoTitle) {
      updateFields.title = "Auto Generated Title";
    }

    const conversation = await Conversation.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found.' });

    res.status(200).json({ success: true, data: { conversation } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error updating conversation.' });
  }
};

exports.deleteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found.' });

    await ChatMessage.deleteMany({ conversationId: conversation._id });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting conversation.' });
  }
};

// Placeholder for stream endpoints to be implemented in C3
exports.sendMessage = async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented in Phase C2' });
};

exports.regenerateMessage = async (req, res) => {
  res.status(501).json({ success: false, message: 'Not implemented in Phase C2' });
};

exports.deleteLastMessage = async (req, res) => {
  try {
    const message = await ChatMessage.findOne({ _id: req.params.messageId, conversationId: req.params.id, userId: req.user._id });
    if (!message) return res.status(404).json({ success: false, message: 'Message not found.' });

    // Validate it's the last message
    const lastMessage = await ChatMessage.findOne({ conversationId: req.params.id }).sort({ createdAt: -1 });
    if (lastMessage._id.toString() !== message._id.toString()) {
      return res.status(400).json({ success: false, message: 'Only the last message can be deleted.' });
    }

    await ChatMessage.deleteOne({ _id: message._id });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting message.' });
  }
};

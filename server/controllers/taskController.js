const Task = require('../models/Task');

const getTasks = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id };

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Task.countDocuments(query);

    res.status(200).json({
      success: true,
      data: tasks,
      pagination: { total, page, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error(`[Task GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving tasks' });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    console.error(`[Task GET One Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving task' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    
    const task = await Task.create({
      userId: req.user._id,
      title,
      description,
      status,
      dueDate
    });

    const { createNotification } = require('./notificationController');
    createNotification(req, req.user._id, 'Task created', `"${task.title}" was added to your tasks.`, '/tasks', 'task', 'normal').catch(() => {});

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    console.error(`[Task CREATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error creating task' });
  }
};

const updateTask = async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, description, status, dueDate },
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    if (status === 'completed') {
      const { createNotification } = require('./notificationController');
      createNotification(req, req.user._id, 'Task completed', `"${task.title}" was marked as completed.`, '/tasks', 'task', 'normal').catch(() => {});
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    console.error(`[Task UPDATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating task' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(`[Task DELETE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error deleting task' });
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };

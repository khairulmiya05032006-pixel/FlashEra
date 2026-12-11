const Folder = require('../models/Folder');
const Document = require('../models/Document');

const getFolders = async (req, res) => {
  try {
    const folders = await Folder.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: folders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error retrieving folders' });
  }
};

const createFolder = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Folder name required' });
    
    const folder = await Folder.create({ userId: req.user._id, name });
    res.status(201).json({ success: true, data: folder });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error creating folder' });
  }
};

const updateFolder = async (req, res) => {
  try {
    const { name } = req.body;
    const folder = await Folder.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { name },
      { new: true }
    );
    if (!folder) return res.status(404).json({ success: false, message: 'Folder not found' });
    res.status(200).json({ success: true, data: folder });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error updating folder' });
  }
};

const deleteFolder = async (req, res) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, userId: req.user._id });
    if (!folder) return res.status(404).json({ success: false, message: 'Folder not found' });

    // Null out folderId on documents
    await Document.updateMany({ folderId: folder._id, userId: req.user._id }, { $set: { folderId: null } });

    await Folder.deleteOne({ _id: folder._id });
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting folder' });
  }
};

module.exports = { getFolders, createFolder, updateFolder, deleteFolder };

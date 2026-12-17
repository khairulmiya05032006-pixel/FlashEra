const Document = require('../models/Document');
const fs = require('fs');
const path = require('path');
const env = require('../config/environment');

const getDocuments = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const query = { userId: req.user._id };

    if (req.query.folderId) {
      query.folderId = req.query.folderId === 'null' ? null : req.query.folderId;
    }
    
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    const documents = await Document.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Document.countDocuments(query);
    const totalPages = Math.ceil(total / limit);

    res.status(200).json({
      success: true,
      data: {
        documents,
        page,
        totalPages,
        total
      }
    });
  } catch (error) {
    console.error(`[Document GET Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving documents' });
  }
};

const getDocument = async (req, res) => {
  try {
    const document = await Document.findOne({ _id: req.params.id, userId: req.user._id });
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });
    
    res.status(200).json({ success: true, data: document });
  } catch (error) {
    console.error(`[Document GET One Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error retrieving document' });
  }
};

const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    let fileType = 'OTHER';
    if (['.pdf'].includes(ext)) fileType = 'PDF';
    else if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) fileType = 'IMAGE';
    else if (['.txt', '.csv', '.md'].includes(ext)) fileType = 'TEXT';
    else if (['.doc', '.docx'].includes(ext)) fileType = 'WORD';
    else if (['.xls', '.xlsx'].includes(ext)) fileType = 'EXCEL';
    else if (['.ppt', '.pptx'].includes(ext)) fileType = 'POWERPOINT';

    const document = await Document.create({
      userId: req.user._id,
      folderId: req.body.folderId || null,
      title: req.body.title || req.file.originalname,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      fileType: fileType,
      tags: req.body.tags ? JSON.parse(req.body.tags) : []
    });

    const { createNotification } = require('./notificationController');
    createNotification(req, req.user._id, 'Document uploaded', `"${document.title || document.originalName}" was uploaded.`, '/documents', 'document', 'normal').catch(() => {});

    res.status(201).json({ success: true, data: document });
  } catch (error) {
    console.error(`[Document UPLOAD Error]: ${error.message}`);
    if (req.file && req.file.path) {
      try { await fs.promises.unlink(req.file.path); } catch (err) {}
    }
    res.status(500).json({ success: false, message: 'Server error uploading document' });
  }
};

const downloadDocument = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user._id });
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const uploadDir = path.resolve(env.UPLOAD_DIR || 'uploads');
    const safePath = path.join(uploadDir, doc.storedName);

    if (!safePath.startsWith(uploadDir)) {
      return res.status(403).json({ success: false, message: 'Path traversal detected' });
    }

    if (!fs.existsSync(safePath)) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    // Sanitize originalName for Content-Disposition (strip CR/LF)
    const sanitizedOriginalName = doc.originalName.replace(/[\r\n]+/g, '');
    res.download(safePath, sanitizedOriginalName);
  } catch (error) {
    console.error(`[Document DOWNLOAD Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error downloading document' });
  }
};

const updateDocument = async (req, res) => {
  try {
    const { title, tags, folderId } = req.body;

    const document = await Document.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, tags, folderId },
      { new: true, runValidators: true }
    );

    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

    res.status(200).json({ success: true, data: document });
  } catch (error) {
    console.error(`[Document UPDATE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error updating document' });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

    const uploadDir = path.resolve(env.UPLOAD_DIR || 'uploads');
    const safePath = path.join(uploadDir, document.storedName);

    if (safePath.startsWith(uploadDir) && fs.existsSync(safePath)) {
      try { await fs.promises.unlink(safePath); } catch (err) {}
    }

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(`[Document DELETE Error]: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error deleting document' });
  }
};

module.exports = { getDocuments, getDocument, uploadDocument, downloadDocument, updateDocument, deleteDocument };

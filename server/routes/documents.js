const express = require('express');
const { body } = require('express-validator');
const { getDocuments, getDocument, uploadDocument, downloadDocument, updateDocument, deleteDocument } = require('../controllers/documentController');
const { requireAuth } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const upload = require('../middleware/upload');

const multer = require('multer');

const router = express.Router();
router.use(requireAuth);

const uploadWrapper = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: 'File too large' });
      }
      return res.status(400).json({ success: false, message: err.message });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.route('/')
  .get(getDocuments)
  .post(
    uploadWrapper,
    uploadDocument
  );

router.route('/:id/download')
  .get(downloadDocument);

router.route('/:id')
  .get(getDocument)
  .put(
    [
      body('title').optional().notEmpty().withMessage('Title cannot be empty').trim()
    ],
    validateRequest,
    updateDocument
  )
  .delete(deleteDocument);

module.exports = router;

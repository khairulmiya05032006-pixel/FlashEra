const express = require('express');
const { getFolders, createFolder, updateFolder, deleteFolder } = require('../controllers/folderController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.route('/')
  .get(getFolders)
  .post(createFolder);

router.route('/:id')
  .patch(updateFolder)
  .delete(deleteFolder);

module.exports = router;

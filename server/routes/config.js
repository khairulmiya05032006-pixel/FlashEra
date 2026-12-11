const express = require('express');
const env = require('../config/environment');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      maxFileSize: env.MAX_FILE_SIZE || 26214400 // default 25MB
    }
  });
});

module.exports = router;

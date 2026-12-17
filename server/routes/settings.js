const express = require('express');
const { requireAuth } = require('../middleware/auth');
const {
  getSettings,
  updateProfile,
  updatePassword,
  updatePreferences,
  exportUserData,
  clearWorkspaceData,
  deleteAccount
} = require('../controllers/settingsController');

const router = express.Router();
router.use(requireAuth);

router.get('/', getSettings);
router.put('/profile', updateProfile);
router.put('/password', updatePassword);
router.patch('/preferences', updatePreferences);
router.get('/export', exportUserData);
router.post('/clear-workspace-data', clearWorkspaceData);
router.delete('/account', deleteAccount);

module.exports = router;

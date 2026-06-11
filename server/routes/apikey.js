const express = require('express');
const router = express.Router();
const { generateApiKey, getApiKey } = require('../controllers/apiKeyController');
const { protect } = require('../middleware/auth');

router.post('/generate', protect, generateApiKey);
router.get('/', protect, getApiKey);

module.exports = router;

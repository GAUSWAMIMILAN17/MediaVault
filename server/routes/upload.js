const express = require('express');
const router = express.Router();
const { uploadImage, getUserImages, deleteImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const { apiKeyAuth } = require('../middleware/apiKeyAuth');
const upload = require('../config/multer');

// Middleware that accepts either JWT or API Key
const flexAuth = (req, res, next) => {
  const hasApiKey = req.headers['x-api-key'];
  const hasBearer = req.headers.authorization && req.headers.authorization.startsWith('Bearer ');

  if (hasApiKey) {
    return apiKeyAuth(req, res, next);
  } else if (hasBearer) {
    return protect(req, res, next);
  } else {
    return res.status(401).json({ message: 'Authentication required. Provide a Bearer token or x-api-key header.' });
  }
};

// Handle multer errors
const handleUpload = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

router.post('/', flexAuth, handleUpload, uploadImage);
router.get('/images', protect, getUserImages);
router.delete('/:id', protect, deleteImage);

module.exports = router;

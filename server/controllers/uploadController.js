const Image = require('../models/Image');

// @desc    Upload an image
// @route   POST /api/upload
// @access  Private (JWT) or API key
const uploadImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded. Please select an image.' });
  }

  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

    const image = await Image.create({
      userId: req.user._id,
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileUrl,
      fileSize: req.file.size,
      mimeType: req.file.mimetype
    });

    res.status(201).json({
      message: 'Image uploaded successfully.',
      image: {
        id: image._id,
        fileName: image.fileName,
        originalName: image.originalName,
        fileUrl: image.fileUrl,
        fileSize: image.fileSize,
        uploadedAt: image.uploadedAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save image. Please try again.' });
  }
};

// @desc    Get all images for a user
// @route   GET /api/upload/images
// @access  Private
const getUserImages = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [images, total] = await Promise.all([
      Image.find({ userId: req.user._id })
        .sort({ uploadedAt: -1 })
        .skip(skip)
        .limit(limit),
      Image.countDocuments({ userId: req.user._id })
    ]);

    res.json({
      images,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve images.' });
  }
};

// @desc    Delete an image
// @route   DELETE /api/upload/:id
// @access  Private
const deleteImage = async (req, res) => {
  const fs = require('fs');
  const path = require('path');

  try {
    const image = await Image.findOne({ _id: req.params.id, userId: req.user._id });

    if (!image) {
      return res.status(404).json({ message: 'Image not found.' });
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '../uploads', image.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Image.deleteOne({ _id: req.params.id });

    res.json({ message: 'Image deleted successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete image.' });
  }
};

module.exports = { uploadImage, getUserImages, deleteImage };

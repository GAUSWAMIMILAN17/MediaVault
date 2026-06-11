const { v4: uuidv4 } = require('uuid');
const ApiKey = require('../models/ApiKey');


const generateApiKey = async (req, res) => {
  try {
    const apiKey = `mv_${uuidv4().replace(/-/g, '')}`;

    // Delete any existing key for this user
    await ApiKey.deleteOne({ userId: req.user._id });

    // Create new key
    const newKey = await ApiKey.create({
      userId: req.user._id,
      apiKey
    });

    res.status(201).json({
      message: 'API key generated successfully.',
      apiKey: newKey.apiKey,
      createdAt: newKey.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate API key. Please try again.' });
  }
};

const getApiKey = async (req, res) => {
  try {
    const keyRecord = await ApiKey.findOne({ userId: req.user._id });

    if (!keyRecord) {
      return res.status(404).json({ message: 'No API key found. Generate one first.' });
    }

    res.json({
      apiKey: keyRecord.apiKey,
      createdAt: keyRecord.createdAt
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve API key.' });
  }
};

module.exports = { generateApiKey, getApiKey };

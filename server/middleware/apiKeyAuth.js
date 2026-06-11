const ApiKey = require('../models/ApiKey');
const User = require('../models/User');

const apiKeyAuth = async (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ message: 'API key is required. Include it in the x-api-key header.' });
  }

  try {
    const keyRecord = await ApiKey.findOne({ apiKey });

    if (!keyRecord) {
      return res.status(401).json({ message: 'Invalid API key.' });
    }

    const user = await User.findById(keyRecord.userId).select('-password');

    if (!user) {
      return res.status(401).json({ message: 'User associated with this API key not found.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ message: 'Server error during API key validation.' });
  }
};

module.exports = { apiKeyAuth };

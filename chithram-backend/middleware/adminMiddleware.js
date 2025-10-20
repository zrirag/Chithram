const User = require('../models/user.model');

const admin = async (req, res, next) => {
  try {
    // We get req.user from the previous authMiddleware
    const user = await User.findById(req.user.id);

    if (user && user.role === 'admin') {
      next();
    } else {
      res.status(403).json({ msg: 'Access denied. Not an admin.' });
    }
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

module.exports = admin;
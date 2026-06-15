const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not configured');
}

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    (req.headers.authorization.startsWith('Bearer ') || req.headers.authorization.startsWith('bearer '))
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorized, no token provided' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Get user from the token (exclude passwordHash)
    req.user = await User.findById(decoded.id).select('-passwordHash');

    if (!req.user) {
      return res.status(401).json({ error: 'Not authorized, user not found' });
    }
  } catch (error) {
    console.error('JWT Verification error:', error.message);
    return res.status(401).json({ error: 'Not authorized, token failed' });
  }

  next();
};

module.exports = { protect };

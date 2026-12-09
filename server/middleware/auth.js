const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError('Please log in to continue', 401);
  let decoded;
  try { decoded = jwt.verify(token, process.env.JWT_SECRET); } catch { throw new AppError('Session expired, please log in again', 401); }
  const user = await User.findById(decoded.id);
  if (!user) throw new AppError('Account no longer exists', 401);
  if (user.isBlocked) throw new AppError('Your account has been blocked', 403);
  req.user = user;
  next();
});

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return next(new AppError('You do not have permission for this action', 403));
  next();
};

// Attaches req.user when a valid token is present, never fails
exports.optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
      const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && !user.isBlocked) req.user = user;
    }
  } catch { /* ignore */ }
  next();
};

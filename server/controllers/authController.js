const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const sendEmail = require('../utils/sendEmail');
const { signToken, randomToken, hashToken } = require('../utils/helpers');

const clean = (u) => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, avatar: u.avatar, emailVerified: u.emailVerified });
const sendAuth = (res, user, remember, status = 200) =>
  res.status(status).json({ success: true, token: signToken(user._id, remember), user: clean(user) });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const { raw, hashed } = randomToken();
  const user = await User.create({ name, email, phone, password, verifyToken: hashed }); // role is always "user" here
  const link = `${process.env.CLIENT_URL}/verify-email/${raw}`;
  sendEmail({ to: user.email, subject: 'Verify your FoodieHub email', html: `<p>Hi ${user.name}, welcome to FoodieHub!</p><p><a href="${link}">Verify your email</a></p><p>${link}</p>` }).catch(console.error);
  sendAuth(res, user, false, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { identifier, password, remember } = req.body;
  const user = await User.findOne({ $or: [{ email: String(identifier).toLowerCase().trim() }, { phone: String(identifier).trim() }] }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new AppError('Invalid credentials', 401);
  if (user.isBlocked) throw new AppError('Your account has been blocked', 403);
  sendAuth(res, user, !!remember);
});

exports.me = asyncHandler(async (req, res) => res.json({ success: true, user: clean(req.user) }));

exports.verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({ verifyToken: hashToken(req.params.token) }).select('+verifyToken');
  if (!user) throw new AppError('Verification link is invalid or already used');
  user.emailVerified = true;
  user.verifyToken = undefined;
  await user.save();
  res.json({ success: true, message: 'Email verified successfully' });
});

exports.resendVerification = asyncHandler(async (req, res) => {
  if (req.user.emailVerified) return res.json({ success: true, message: 'Already verified' });
  const { raw, hashed } = randomToken();
  await User.updateOne({ _id: req.user._id }, { verifyToken: hashed });
  const link = `${process.env.CLIENT_URL}/verify-email/${raw}`;
  await sendEmail({ to: req.user.email, subject: 'Verify your FoodieHub email', html: `<p><a href="${link}">Verify your email</a></p><p>${link}</p>` });
  res.json({ success: true, message: 'Verification email sent' });
});

// Always responds the same way so account existence is not leaked
exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (user) {
    const { raw, hashed } = randomToken();
    user.resetToken = hashed;
    user.resetExpires = Date.now() + 30 * 60 * 1000;
    await user.save({ validateBeforeSave: false });
    const link = `${process.env.CLIENT_URL}/reset-password/${raw}`;
    await sendEmail({ to: user.email, subject: 'Reset your FoodieHub password', html: `<p>This link is valid for 30 minutes.</p><p><a href="${link}">Reset password</a></p><p>${link}</p>` });
  }
  res.json({ success: true, message: 'If that email exists, a reset link has been sent' });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ resetToken: hashToken(req.params.token), resetExpires: { $gt: Date.now() } }).select('+resetToken +resetExpires');
  if (!user) throw new AppError('Reset link is invalid or has expired');
  user.password = req.body.password;
  user.resetToken = undefined;
  user.resetExpires = undefined;
  await user.save();
  sendAuth(res, user, false);
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw new AppError('Current password is incorrect', 400);
  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});

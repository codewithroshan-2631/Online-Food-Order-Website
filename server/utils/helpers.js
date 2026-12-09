const jwt = require('jsonwebtoken');
const crypto = require('crypto');

exports.signToken = (id, remember = false) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: remember ? '30d' : '1d' });

exports.escapeRegex = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.randomToken = () => {
  const raw = crypto.randomBytes(32).toString('hex');
  return { raw, hashed: crypto.createHash('sha256').update(raw).digest('hex') };
};
exports.hashToken = (raw) => crypto.createHash('sha256').update(raw).digest('hex');

exports.makeOrderId = () =>
  `FH${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

exports.slugify = (s) =>
  String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

exports.pick = (obj, keys) => keys.reduce((a, k) => (obj[k] !== undefined ? { ...a, [k]: obj[k] } : a), {});

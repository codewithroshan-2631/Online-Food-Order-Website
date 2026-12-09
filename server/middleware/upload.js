const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const cloudinary = require('cloudinary').v2;
const AppError = require('../utils/AppError');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) =>
    /^image\/(jpe?g|png|webp|gif)$/.test(file.mimetype) ? cb(null, true) : cb(new AppError('Only image files are allowed', 400)),
});

const cloudEnabled = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

function saveFile(file) {
  if (cloudEnabled()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: 'foodiehub', resource_type: 'image' }, (err, result) => (err ? reject(err) : resolve(result.secure_url)))
        .end(file.buffer);
    });
  }
  const dir = path.join(__dirname, '..', 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${path.extname(file.originalname).toLowerCase() || '.jpg'}`;
  fs.writeFileSync(path.join(dir, name), file.buffer);
  return Promise.resolve(`${process.env.SERVER_URL || ''}/uploads/${name}`);
}

// Accepts any image fields; puts URLs onto req.body (field "images" => array, others => string)
const handleImages = [
  upload.any(),
  async (req, res, next) => {
    try {
      for (const file of req.files || []) {
        const url = await saveFile(file);
        if (file.fieldname === 'images') (req.body.images = req.body.images || []).push(url);
        else req.body[file.fieldname] = url;
      }
      next();
    } catch (e) { next(e); }
  },
];

module.exports = { handleImages };

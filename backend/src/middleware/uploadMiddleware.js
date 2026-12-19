const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { AppError } = require('../utils/apiResponse');

const uploadDir = path.resolve(__dirname, '../../uploads/products');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `upload-${uniqueSuffix}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !ALLOWED_EXTENSIONS.has(ext)) {
    return cb(
      new AppError(
        'Format d’image non autorisé. Utilisez uniquement JPG, JPEG, PNG ou WEBP.',
        400
      )
    );
  }
  return cb(null, true);
}

const uploadProductImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 3 * 1024 * 1024, // 3 Mo max
  },
});

module.exports = {
  uploadProductImage,
  uploadDir,
};

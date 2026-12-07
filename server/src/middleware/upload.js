import multer from 'multer';
import fs from 'fs';
import path from 'path';
import config from '../config/env.js';
import { logger } from '../utils/logger.js';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // /tmp is the only writable location on Vercel, and it does not exist yet.
    if (!fs.existsSync(config.uploadDir)) fs.mkdirSync(config.uploadDir, { recursive: true });
    cb(null, config.uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const base = path
      .basename(file.originalname || 'logo', ext)
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .slice(0, 60);
    cb(null, `dealer-${Date.now()}-${Math.round(Math.random() * 1e6).toString(36)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: Math.round(config.maxLogoSizeMb * 1024 * 1024) },
});

export const uploadLogo = upload.single('logo');

export const logoUploadErrorHandler = (err, req, res, next) => {
  if (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: `Logo file size must be under ${config.maxLogoSizeMb} MB` });
    }
    return res.status(400).json({ success: false, message: 'Logo upload failed' });
  }
  next();
};

export const ensureUploadDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

export default upload;

import multer from 'multer';
import fs from 'fs';
import path from 'path';
import config from '../config/env.js';

// Files are held in memory: the controller stores them in Supabase Storage when
// it is configured, and only falls back to the local disk for development.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.round(config.maxLogoSizeMb * 1024 * 1024) },
});

export const uploadLogo = upload.single('logo');

export function buildLogoFileName(originalName) {
  const ext = path.extname(originalName || '').toLowerCase() || '.png';
  return `dealer-${Date.now()}-${Math.round(Math.random() * 1e6).toString(36)}${ext}`;
}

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

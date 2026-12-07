import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';
import { uploadLogo as uploadLogoMiddleware, logoUploadErrorHandler, ensureUploadDir } from '../middleware/upload.js';
import { isStorageEnabled, publicUrl, LOGO_BUCKET } from '../services/storage.js';
import logoController from '../controllers/logoController.js';

ensureUploadDir(config.uploadDir);

const router = Router();

router.get('/:filename', (req, res) => {
  const filename = path.basename(req.params.filename || '');
  if (!filename) return res.status(400).json({ success: false, message: 'Filename is required' });
  if (isStorageEnabled()) {
    return res.redirect(302, publicUrl({ bucket: LOGO_BUCKET, fileName: filename }));
  }
  const filePath = path.join(config.uploadDir, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ success: false, message: 'Logo not found' });
  }
  return res.sendFile(filePath);
});

router.post('/upload', uploadLogoMiddleware, logoUploadErrorHandler, logoController.uploadLogo);
router.get('/', logoController.listLogo);
router.delete('/:filename', logoController.deleteLogo);

export default router;

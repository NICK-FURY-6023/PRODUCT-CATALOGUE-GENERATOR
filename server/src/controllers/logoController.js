import { config } from '../config/env.js';
import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger.js';

const uploadLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Logo file is required (field name: logo)' });
    }
    const filename = req.file.filename;
    const url = `/api/logo/${filename}`;
    const settings = await (await import('../models/ApplicationSettings.js')).default.findOneAndUpdate(
      { key: 'application' },
      {
        key: 'application',
        dealerLogo: { filename, url, uploadedAt: new Date() },
      },
      { upsert: true, new: true }
    );
    return res.json({ success: true, data: { filename, url, dealerName: settings?.dealerName || '' } });
  } catch (err) {
    next(err);
  }
};

const listLogo = async (req, res, next) => {
  try {
    const settings = await (await import('../models/ApplicationSettings.js')).default.findOne({ key: 'application' }).lean();
    const logo = settings?.dealerLogo;
    return res.json({ success: true, data: { logo: logo || { filename: '', url: '', uploadedAt: null } } });
  } catch (err) {
    next(err);
  }
};

const deleteLogo = async (req, res, next) => {
  try {
    const settings = await (await import('../models/ApplicationSettings.js')).default.findOne({ key: 'application' });
    if (settings?.dealerLogo?.filename) {
      const filePath = path.join(config.uploadDir, settings.dealerLogo.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await (await import('../models/ApplicationSettings.js')).default.updateOne(
      { key: 'application' },
      { $unset: { 'dealerLogo': '' } }
    );
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

export default { uploadLogo, listLogo, deleteLogo };

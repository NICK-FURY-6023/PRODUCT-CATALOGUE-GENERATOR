import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';
import { getSettings, updateSettings } from '../services/settingsService.js';

const uploadLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Logo file is required (field name: logo)' });
    }
    const filename = req.file.filename;
    const url = `/api/logo/${filename}`;
    const settings = await updateSettings({
      dealerLogo: { filename, url, uploadedAt: new Date() },
    });
    return res.json({ success: true, data: { filename, url, dealerName: settings.dealerName || '' } });
  } catch (err) {
    next(err);
  }
};

const listLogo = async (req, res, next) => {
  try {
    const settings = await getSettings();
    const logo = settings?.dealerLogo;
    return res.json({ success: true, data: { logo: logo || { filename: '', url: '', uploadedAt: null } } });
  } catch (err) {
    next(err);
  }
};

const deleteLogo = async (req, res, next) => {
  try {
    const settings = await getSettings();
    const oldLogo = settings?.dealerLogo;
    if (oldLogo?.filename) {
      const filePath = path.join(config.uploadDir, oldLogo.filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await updateSettings({
      dealerLogo: { filename: '', url: '', uploadedAt: null },
    });
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

export default { uploadLogo, listLogo, deleteLogo };

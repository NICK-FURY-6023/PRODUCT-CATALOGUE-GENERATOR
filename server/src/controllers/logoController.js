import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';
import { getSettings, updateSettings } from '../services/settingsService.js';
import { buildLogoFileName, ensureUploadDir } from '../middleware/upload.js';
import { isStorageEnabled, uploadBuffer, removeFile, LOGO_BUCKET } from '../services/storage.js';

const deleteLogoFile = async (logo) => {
  if (!logo?.filename) return;
  if (isStorageEnabled()) {
    await removeFile({ bucket: LOGO_BUCKET, fileName: logo.filename });
    return;
  }
  try {
    fs.unlinkSync(path.join(config.uploadDir, logo.filename));
  } catch {
    // A logo that is already gone must not block the settings update.
  }
};

const uploadLogo = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Logo file is required (field name: logo)' });
    }

    const filename = buildLogoFileName(req.file.originalname);
    let url;
    if (isStorageEnabled()) {
      ({ url } = await uploadBuffer({
        bucket: LOGO_BUCKET,
        fileName: filename,
        buffer: req.file.buffer,
        contentType: req.file.mimetype,
      }));
    } else {
      ensureUploadDir(config.uploadDir);
      fs.writeFileSync(path.join(config.uploadDir, filename), req.file.buffer);
      url = `/api/logo/${filename}`;
    }

    const previous = (await getSettings())?.dealerLogo;
    if (previous?.filename && previous.filename !== filename) await deleteLogoFile(previous);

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
    await deleteLogoFile(settings?.dealerLogo);
    await updateSettings({
      dealerLogo: { filename: '', url: '', uploadedAt: null },
    });
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

export default { uploadLogo, listLogo, deleteLogo };

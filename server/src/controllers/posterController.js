import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';
import * as posterService from '../services/posterService.js';
import {
  createPoster,
  deletePoster as deletePosterRepository,
  findPosterById,
  listPosters as listPostersRepository,
  updatePoster as updatePosterRepository,
} from '../repositories/posterRepository.js';
import { findProductById } from '../repositories/productRepository.js';
import { getSettings } from '../services/settingsService.js';
import { isStorageEnabled, publicUrl, removeFile, POSTER_BUCKET } from '../services/storage.js';

const buildPosterForProduct = async (productDoc) => {
  const settings = await getSettings();
  const posterConfig = posterService.buildPosterConfigForProduct(productDoc, settings);
  return {
    settings,
    logoUrl: settings.dealerLogo?.url || '',
    posterConfig,
  };
};

const generatePoster = async (req, res, next) => {
  try {
    if (!req.body?.productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }
    const productDoc = await findProductById(req.body.productId);
    if (!productDoc) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { settings, logoUrl, posterConfig } = await buildPosterForProduct(productDoc);
    const poster = await createPoster({
      product: productDoc._id,
      productCode: productDoc.productCode,
      productName: productDoc.name,
      range: productDoc.range,
      format: 'pdf',
      config: posterConfig,
      logoUrl,
      dealerName: settings.dealerName || '',
      customerCareNumber: settings.customerCareNumber || '1800-120-332222',
      verificationStatus: productDoc.status || 'unverified',
      status: 'generated',
    });

    const file = await posterService.generatePosterFile({ poster });

    const saved = await updatePosterRepository(poster._id, {
      status: 'generated',
      fileUrl: file.url,
      fileName: file.fileName,
      error: '',
    });

    return res.json({ success: true, data: saved });
  } catch (err) {
    next(err);
  }
};

const exportPoster = async (req, res, next, format) => {
  try {
    if (!req.body?.posterId) {
      return res.status(400).json({ success: false, message: 'posterId is required' });
    }
    const posterDoc = await findPosterById(req.body.posterId);
    if (!posterDoc) {
      return res.status(404).json({ success: false, message: 'Poster not found' });
    }

    let posterConfig = posterDoc.config;
    if (!posterConfig || Object.keys(posterConfig).length === 0) {
      const product = await findProductById(posterDoc.product);
      const settings = await getSettings();
      posterConfig = posterService.buildPosterConfigForProduct(product || {}, settings);
    }

    const file = await posterService.generatePosterFile({
      poster: {
        ...posterDoc,
        config: posterConfig,
        logoUrl: posterDoc.logoUrl || '',
        format,
      },
    });

    const saved = await updatePosterRepository(posterDoc._id, {
      format,
      status: 'generated',
      fileUrl: file.url,
      fileName: file.fileName,
      error: '',
    });

    return res.json({
      success: true,
      data: { url: file.url, filename: file.fileName, posterId: String(posterDoc._id), poster: saved },
    });
  } catch (err) {
    next(err);
  }
};

const exportPosterPdf = (req, res, next) => exportPoster(req, res, next, 'pdf');
const exportPosterPng = (req, res, next) => exportPoster(req, res, next, 'png');

const listPosters = async (req, res, next) => {
  try {
    const posters = await listPostersRepository();
    return res.json({ success: true, data: posters });
  } catch (err) {
    next(err);
  }
};

const getPoster = async (req, res, next) => {
  try {
    const poster = await findPosterById(req.params.id);
    if (!poster) {
      return res.status(404).json({ success: false, message: 'Poster not found' });
    }
    return res.json({ success: true, data: poster });
  } catch (err) {
    next(err);
  }
};

const deletePoster = async (req, res, next) => {
  try {
    const poster = await deletePosterRepository(req.params.id);
    if (!poster) {
      return res.status(404).json({ success: false, message: 'Poster not found' });
    }
    if (poster.fileName) {
      if (isStorageEnabled()) {
        await removeFile({ bucket: POSTER_BUCKET, fileName: poster.fileName });
      } else {
        try {
          fs.unlinkSync(path.join(config.exportDir, poster.fileName));
        } catch {
          // The record is removed even if the file is already gone.
        }
      }
    }
    return res.json({ success: true, data: { ok: true } });
  } catch (err) {
    next(err);
  }
};

const downloadPosterFile = async (req, res, next) => {
  try {
    const filename = path.basename(req.params.filename);
    if (isStorageEnabled()) {
      return res.redirect(302, publicUrl({ bucket: POSTER_BUCKET, fileName: filename }));
    }
    const filePath = path.join(config.exportDir, filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Poster file not found' });
    }
    const ext = path.extname(filename).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'application/pdf';
    res.set({
      'Content-Type': mime,
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    });
    return fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    next(err);
  }
};

export default {
  generatePoster,
  exportPosterPdf,
  exportPosterPng,
  listPosters,
  getPoster,
  deletePoster,
  downloadPosterFile,
};
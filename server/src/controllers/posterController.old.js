import fs from 'fs';
import path from 'path';
import { config } from '../config/env.js';
import * as posterService from '../services/posterService.js';
import Poster from '../models/Poster.js';
import Product from '../models/Product.js';
import { logger } from '../utils/logger.js';

const generatePoster = async (req, res, next) => {
  try {
    if (!req.body?.productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }
    const productDoc = await Product.findById(req.body.productId).lean();
    if (!productDoc) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const config = posterService.buildPosterConfig(productDoc);
    const poster = await Poster.create({
      product: productDoc._id,
      productCode: productDoc.productCode,
      productName: productDoc.name,
      range: productDoc.range,
      format: 'pdf',
      config,
      status: 'generated',
    });
    const file = await posterService.generatePosterFile({
      poster: { ...poster.toObject(), ...config, format: 'pdf' },
      outDir: config.exportDir,
    });
    await Poster.findByIdAndUpdate(poster._id, {
      status: 'generated',
      fileUrl: file.url,
      fileName: file.fileName,
    });
    return res.json({ success: true, data: { poster, ...file } });
  } catch (err) {
    next(err);
  }
};

const exportPosterPdf = async (req, res, next) => {
  try {
    if (!req.body?.posterId) {
      return res.status(400).json({ success: false, message: 'posterId is required' });
    }
    const posterDoc = await Poster.findById(req.body.posterId);
    if (!posterDoc) {
      return res.status(404).json({ success: false, message: 'Poster not found' });
    }
    const file = await posterService.generatePosterFile({
      poster: { ...posterDoc.toObject(), ...posterDoc.config, format: posterDoc.format || 'pdf' },
      outDir: config.exportDir,
    });
    await Poster.findByIdAndUpdate(req.body.posterId, {
      status: 'generated',
      fileUrl: file.url,
      fileName: file.fileName,
    });
    return res.json({ success: true, data: { url: file.url, filename: file.fileName, posterId: String(posterDoc._id) } });
  } catch (err) {
    next(err);
  }
};

const exportPosterPng = async (req, res, next) => {
  try {
    if (!req.body?.posterId) {
      return res.status(400).json({ success: false, message: 'posterId is required' });
    }
    const posterDoc = await Poster.findById(req.body.posterId);
    if (!posterDoc) {
      return res.status(404).json({ success: false, message: 'Poster not found' });
    }
    const file = await posterService.generatePosterFile({
      poster: { ...posterDoc.toObject(), ...posterDoc.config, format: 'png' },
      outDir: config.exportDir,
    });
    await Poster.findByIdAndUpdate(req.body.posterId, {
      status: 'generated',
      fileUrl: file.url,
      fileName: file.fileName,
      format: 'png',
    });
    return res.json({ success: true, data: { url: file.url, filename: file.fileName, posterId: String(posterDoc._id) } });
  } catch (err) {
    next(err);
  }
};

const listPosters = async (req, res, next) => {
  try {
    const posters = await Poster.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ success: true, data: posters });
  } catch (err) {
    next(err);
  }
};

const getPoster = async (req, res, next) => {
  try {
    const poster = await Poster.findById(req.params.id).lean();
    if (!poster) {
      return res.status(404).json({ success: false, message: 'Poster not found' });
    }
    return res.json({ success: true, data: poster });
  } catch (err) {
    next(err);
  }
};

const downloadPosterFile = async (req, res, next) => {
  try {
    const filename = req.params.filename;
    const safe = path.basename(filename);
    const filePath = path.join(config.exportDir, safe);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Poster file not found' });
    }
    const ext = path.extname(safe).toLowerCase();
    const mime = ext === '.png' ? 'image/png' : 'application/pdf';
    res.set({
      'Content-Type': mime,
      'Content-Disposition': `attachment; filename="${safe}"`,
    });
    const stream = fs.createReadStream(filePath);
    return stream.pipe(res);
  } catch (err) {
    next(err);
  }
};

export default { generatePoster, exportPosterPdf, exportPosterPng, listPosters, getPoster, downloadPosterFile };

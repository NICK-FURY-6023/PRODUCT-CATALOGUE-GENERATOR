import { validationResult } from 'express-validator';
import * as productService from '../services/productService.js';
import * as officialService from '../services/jaquarOfficialService.js';
import { logger } from '../utils/logger.js';

const parsePastedProduct = async (req, res, next) => {
  try {
    const result = await productService.parsePastedProduct(req.body?.pastedText || '');
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const verifyOfficialProduct = async (req, res, next) => {
  try {
    if (!req.body?.productCode) {
      return res.status(400).json({ success: false, message: 'Product code is required for official verification' });
    }
    const result = await officialService.verifyProduct(req.body || {});
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const listProducts = async (req, res, next) => {
  try {
    const result = await productService.listProducts();
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const result = await productService.getProductById(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const result = await productService.createProduct(req.body);
    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const result = await productService.updateProduct(req.params.id, req.body);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const result = await productService.deleteProduct(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const duplicateProduct = async (req, res, next) => {
  try {
    const result = await productService.duplicateProduct(req.params.id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export default {
  parsePastedProduct,
  verifyOfficialProduct,
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  duplicateProduct,
};

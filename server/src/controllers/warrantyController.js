import * as officialService from '../services/jaquarOfficialService.js';
import { logger } from '../utils/logger.js';
import Warranty from '../models/Warranty.js';

const verifyWarranty = async (req, res, next) => {
  try {
    if (!req.body?.productCode) {
      return res.status(400).json({ success: false, message: 'Product code is required for warranty verification' });
    }
    const result = await officialService.verifyWarrantyForProduct(req.body.productCode, {
      name: req.body.name,
      finish: req.body.finish,
      productType: req.body.productType,
    });
    return res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getWarranties = async (req, res, next) => {
  try {
    const warranties = await Warranty.find({ active: { $ne: false } }).sort({ category: 1, productLine: 1 });
    return res.json({ success: true, data: warranties });
  } catch (err) {
    next(err);
  }
};

const getWarrantyCategories = async (req, res, next) => {
  try {
    const data = await officialService.getWarrantyData();
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export default { verifyWarranty, getWarrantyCategories, getWarranties };

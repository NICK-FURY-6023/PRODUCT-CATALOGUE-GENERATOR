import Product from '../models/Product.js';
import ProductCategory from '../models/ProductCategory.js';
import Warranty from '../models/Warranty.js';
import VerificationRecord from '../models/VerificationRecord.js';
import { verifyProduct, getWarrantyData } from './jaquarOfficialService.js';
import { logger } from '../utils/logger.js';

const CATEGORY_MAP = [
  { key: 'faucets', name: 'Faucets', officialSlug: '/en/faucets' },
  { key: 'showers', name: 'Showers', officialSlug: '/en/showers' },
  { key: 'thermostatic-mixers', name: 'Thermostatic Mixers', officialSlug: '/en/thermostatic-mixers-products' },
  { key: 'bath', name: 'Bath', officialSlug: '/en/bath' },
  { key: 'lighting', name: 'Lighting', officialSlug: '/en/light' },
];

export async function listProducts() {
  const products = await Product.find().sort({ updatedAt: -1 }).lean();
  const categories = await ProductCategory.find().lean();
  return { products, categories };
}

export async function getProductById(id) {
  const product = await Product.findById(id).lean();
  if (!product) return null;
  const category = product.category
    ? await ProductCategory.findById(product.category).lean()
    : null;
  const warranty = product.warrantyId
    ? await Warranty.findById(product.warrantyId).lean()
    : null;
  const verificationRecords = await VerificationRecord.find({ product: id }).sort({ createdAt: -1 }).lean();
  return { product, category, warranty, verificationRecords };
}

export async function createProduct(input, userId = 'local') {
  const existing = await Product.findOne({ productCode: input.productCode }).lean();
  const status = existing ? 'unverified' : 'draft';
  const product = await Product.create({
    ...input,
    status,
    sourceUrls: input.sourceUrls || [],
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now(),
  });
  return product;
}

export async function updateProduct(id, input, userId = 'local') {
  const product = await Product.findByIdAndUpdate(id, input, { new: true, runValidators: true }).lean();
  await Product.findByIdAndUpdate(id, { updatedAt: new Date() });
  return product;
}

export async function deleteProduct(id) {
  const product = await Product.findByIdAndDelete(id);
  return product;
}

export async function duplicateProduct(id) {
  const source = await Product.findById(id).lean();
  if (!source) return null;
  const copy = await Product.create({
    ...source,
    _id: undefined,
    productCode: source.productCode ? `${source.productCode}-COPY` : `COPY-${Date.now()}`,
    name: `${source.name} (Copy)`,
    status: 'draft',
    sourceUrls: source.sourceUrls || [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
  return copy;
}

export async function parsePastedProduct(pastedText) {
  const text = String(pastedText || '');
  const codeMatch = text.match(/HSH-[A-Z0-9-]+|VGP-[A-Z0-9-]+|[A-Z]{2,4}-[A-Z]{2,4}-\d+[A-Z0-9]*/i);
  const productCode = (codeMatch ? codeMatch[0] : '').toUpperCase();
  const mrpMatch = text.match(/MRP[\s\S]{0,30}?([\u20B9₹]*[\d,]+(?:\.\d{1,2})?)/i);
  const mrp = mrpMatch ? Number(String(mrpMatch[1]).replace(/[₹,]/g, '')) : null;
  const nameMatch = text.match(/Alive[^\n]{0,80}|Thermostatic[^\n]{0,80}/i);
  return {
    productCode,
    name: nameMatch ? nameMatch[0].trim() : '',
    mrp,
    pastedText,
    extracted: { productCode, mrp },
  };
}

export { CATEGORY_MAP };
export { getWarrantyData };
export { verifyProduct };
export { logger };
export default {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  duplicateProduct,
  parsePastedProduct,
};

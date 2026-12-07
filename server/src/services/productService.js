import { verifyProduct, getWarrantyData } from './jaquarOfficialService.js';
import { logger } from '../utils/logger.js';
import {
  deleteProduct as deleteProductRepository,
  duplicateProduct as duplicateProductRepository,
  findProductByCode,
  getProductById as getProductByIdRepository,
  insertProduct,
  listProducts as listProductsRepository,
  updateProduct as updateProductRepository,
} from '../repositories/productRepository.js';

const CATEGORY_MAP = [
  { key: 'faucets', name: 'Faucets', officialSlug: '/en/faucets' },
  { key: 'showers', name: 'Showers', officialSlug: '/en/showers' },
  { key: 'thermostatic-mixers', name: 'Thermostatic Mixers', officialSlug: '/en/thermostatic-mixers-products' },
  { key: 'bath', name: 'Bath', officialSlug: '/en/bath' },
  { key: 'lighting', name: 'Lighting', officialSlug: '/en/light' },
];

export async function listProducts() {
  return listProductsRepository();
}

export async function getProductById(id) {
  return getProductByIdRepository(id);
}

export async function createProduct(input, userId = 'local') {
  const existing = await findProductByCode(input.productCode);
  const status = existing ? 'unverified' : 'draft';
  return insertProduct({ ...input, status, sourceUrls: input.sourceUrls || [] });
}

export async function updateProduct(id, input, userId = 'local') {
  return updateProductRepository(id, input);
}

export async function deleteProduct(id) {
  return deleteProductRepository(id);
}

export async function duplicateProduct(id) {
  return duplicateProductRepository(id);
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

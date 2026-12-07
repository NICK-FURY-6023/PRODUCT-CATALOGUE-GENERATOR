import { supabaseFrom, assertSupabase } from './supabaseQuery.js';
import { mapCategoryRow, findCategoryById, listCategories } from './categoryRepository.js';
import { mapWarrantyRow, findWarrantyById } from './warrantyRepository.js';
import { mapVerificationRecordRow, listVerificationRecords } from './verificationRepository.js';

export function mapProductRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    productCode: row.product_code,
    enteredCode: row.entered_code,
    name: row.name,
    range: row.range || '',
    description: row.description || '',
    mrp: Number(row.mrp) || 0,
    mrpCurrency: row.mrp_currency || 'INR',
    finish: row.finish || '',
    category: row.category_id,
    productType: row.product_type || '',
    material: row.material || '',
    dimensions: row.dimensions || '',
    compatibility: row.compatibility || '',
    workingPressure: row.working_pressure || '',
    waterTemperature: row.water_temperature || '',
    flowType: row.flow_type || '',
    flowRate: row.flow_rate || '',
    flowRates: row.flow_rates || [],
    specialTechnology: row.special_technology || '',
    cleaningSystem: row.cleaning_system || '',
    installationRequirement: row.installation_requirement || '',
    unverifiedFields: row.unverified_fields || [],
    features: row.features || [],
    warrantyId: row.warranty_id,
    warrantyCategory: row.warranty_category || '',
    warrantyProduct: row.warranty_product || '',
    warrantyDurationYears: Number(row.warranty_duration_years) || 0,
    warrantyDurationText: row.warranty_duration_text || '',
    warrantyStatus: row.warranty_status || 'unverified',
    status: row.status || 'draft',
    verificationNote: row.verification_note || '',
    sourceUrls: row.source_urls || [],
    officialSnapshot: row.official_snapshot,
    inclusiveOfTaxes: row.inclusive_of_taxes,
    verificationTimestamp: row.verification_timestamp,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const PRODUCT_FIELDS = [
  ['productCode', 'product_code', (value) => value],
  ['enteredCode', 'entered_code', (value) => value ?? null],
  ['name', 'name', (value) => value],
  ['range', 'range', (value) => value ?? ''],
  ['description', 'description', (value) => value ?? ''],
  ['mrp', 'mrp', (value) => Number(value) || 0],
  ['mrpCurrency', 'mrp_currency', (value) => value ?? 'INR'],
  ['finish', 'finish', (value) => value ?? ''],
  ['category', 'category_id', (value) => (value === '' || value === undefined ? null : value)],
  ['productType', 'product_type', (value) => value ?? ''],
  ['material', 'material', (value) => value ?? ''],
  ['dimensions', 'dimensions', (value) => value ?? ''],
  ['compatibility', 'compatibility', (value) => value ?? ''],
  ['workingPressure', 'working_pressure', (value) => value ?? ''],
  ['waterTemperature', 'water_temperature', (value) => value ?? ''],
  ['flowType', 'flow_type', (value) => value ?? ''],
  ['flowRate', 'flow_rate', (value) => value ?? ''],
  ['flowRates', 'flow_rates', (value) => value ?? []],
  ['specialTechnology', 'special_technology', (value) => value ?? ''],
  ['cleaningSystem', 'cleaning_system', (value) => value ?? ''],
  ['installationRequirement', 'installation_requirement', (value) => value ?? ''],
  ['unverifiedFields', 'unverified_fields', (value) => value ?? []],
  ['features', 'features', (value) => value ?? []],
  ['warrantyId', 'warranty_id', (value) => (value === '' || value === undefined ? null : value)],
  ['warrantyCategory', 'warranty_category', (value) => value ?? ''],
  ['warrantyProduct', 'warranty_product', (value) => value ?? ''],
  ['warrantyDurationYears', 'warranty_duration_years', (value) => Number(value) || 0],
  ['warrantyDurationText', 'warranty_duration_text', (value) => value ?? ''],
  ['warrantyStatus', 'warranty_status', (value) => value ?? 'unverified'],
  ['status', 'status', (value) => value ?? 'draft'],
  ['verificationNote', 'verification_note', (value) => value ?? ''],
  ['sourceUrls', 'source_urls', (value) => value ?? []],
  ['officialSnapshot', 'official_snapshot', (value) => value ?? null],
  ['inclusiveOfTaxes', 'inclusive_of_taxes', (value) => value !== false],
  ['verificationTimestamp', 'verification_timestamp', (value) => (value === '' || value === undefined ? null : value)],
];

export function productPatchFromInput(input, { partial = false } = {}) {
  const row = {};

  for (const [inputKey, column, transform] of PRODUCT_FIELDS) {
    if (partial && input[inputKey] === undefined) continue;
    const value = transform(input[inputKey]);
    if (value === undefined) continue;
    row[column] = value;
  }

  return row;
}

export async function insertProduct(input) {
  const row = productPatchFromInput(input, { partial: false });
  if (!row.product_code) throw new Error('Product code is required');
  if (!row.name) throw new Error('Product name is required');

  const data = assertSupabase(await supabaseFrom('products').insert(row).select().single(), 'create product');
  return mapProductRow(data);
}

export async function updateProduct(id, input) {
  const changes = productPatchFromInput(input, { partial: true });
  if (Object.keys(changes).length === 0) return findProductById(id);

  const data = assertSupabase(
    await supabaseFrom('products').update(changes).eq('id', id).select().maybeSingle(),
    'update product'
  );
  return data ? mapProductRow(data) : null;
}

export async function deleteProduct(id) {
  const data = assertSupabase(
    await supabaseFrom('products').delete().eq('id', id).select().maybeSingle(),
    'delete product'
  );
  return data ? mapProductRow(data) : null;
}

export async function duplicateProduct(id) {
  const source = assertSupabase(
    await supabaseFrom('products').select('*').eq('id', id).maybeSingle(),
    'duplicate product'
  );
  if (!source) return null;

  const { id: _id, created_at: _createdAt, updated_at: _updatedAt, ...copy } = source;
  const data = assertSupabase(
    await supabaseFrom('products').insert({
      ...copy,
      product_code: `${source.product_code}-COPY`,
      name: `${source.name} (Copy)`,
      status: 'draft',
    }).select().single(),
    'duplicate product'
  );
  return mapProductRow(data);
}

export async function findProductById(id) {
  const data = assertSupabase(
    await supabaseFrom('products').select('*').eq('id', id).maybeSingle(),
    'get product'
  );
  return data ? mapProductRow(data) : null;
}

export async function findProductByCode(productCode) {
  const data = assertSupabase(
    await supabaseFrom('products').select('*').eq('product_code', productCode).maybeSingle(),
    'get product by code'
  );
  return data ? mapProductRow(data) : null;
}

export async function getProductById(id) {
  const product = await findProductById(id);
  if (!product) return null;

  const [category, warranty, verificationRecords] = await Promise.all([
    product.category ? findCategoryById(product.category) : Promise.resolve(null),
    product.warrantyId ? findWarrantyById(product.warrantyId) : Promise.resolve(null),
    listVerificationRecords(id),
  ]);

  return { product, category, warranty, verificationRecords };
}

export async function listProducts() {
  const [products, categories] = await Promise.all([
    supabaseFrom('products').select('*').order('updated_at', { ascending: false }),
    supabaseFrom('product_categories').select('*').order('name', { ascending: true }),
  ]);

  assertSupabase(products, 'list products');
  assertSupabase(categories, 'list categories');

  return {
    products: (products.data || []).map(mapProductRow),
    categories: (categories.data || []).map(mapCategoryRow),
  };
}

export async function countProducts() {
  const data = assertSupabase(await supabaseFrom('products').select('id'), 'count products');
  return data?.length || 0;
}
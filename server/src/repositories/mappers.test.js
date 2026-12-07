import test from 'node:test';
import assert from 'node:assert/strict';
import { mapProductRow, productPatchFromInput } from './productRepository.js';
import { mapPosterRow } from './posterRepository.js';
import { mapSettingsRow } from './settingsRepository.js';
import { mapCategoryRow } from './categoryRepository.js';
import { mapWarrantyRow } from './warrantyRepository.js';
import { mapVerificationRecordRow } from './verificationRepository.js';

const PRODUCT_ID = '11111111-1111-4111-8111-111111111111';
const CATEGORY_ID = '22222222-2222-4222-8222-222222222222';
const WARRANTY_ID = '33333333-3333-4333-8333-333333333333';

test('mapProductRow converts the Postgres row to the API shape', () => {
  const product = mapProductRow({
    id: PRODUCT_ID,
    product_code: 'HSH-BCH-85537M',
    entered_code: 'HSH-BCH-85537M',
    name: 'Alive Maze Metal Hand Shower - Black Chrome',
    range: 'Maze Shower',
    description: 'Hand shower description',
    mrp: '3500.00',
    mrp_currency: 'INR',
    finish: 'Black Chrome',
    category_id: CATEGORY_ID,
    product_type: 'Hand Shower',
    material: 'Stainless Steel & ABS',
    dimensions: '63 × 95 mm',
    compatibility: '',
    working_pressure: '',
    water_temperature: '',
    flow_type: 'Single Flow',
    flow_rate: '0.5 Bar: 10.00 L/min',
    flow_rates: [{ pressure: '0.5 Bar', rate: '10.00 L/min' }],
    special_technology: 'Rubit Cleaning System',
    cleaning_system: 'Rubit',
    installation_requirement: '',
    unverified_fields: ['flowRate'],
    features: [{ heading: 'Single Flow', description: 'A single flow.' }],
    warranty_id: WARRANTY_ID,
    warranty_category: 'Faucets',
    warranty_product: 'Hand showers',
    warranty_duration_years: '10.00',
    warranty_duration_text: '10 Years',
    warranty_status: 'verified',
    status: 'verified',
    verification_note: 'Verified',
    source_urls: [{ label: 'Official Product Page', url: 'https://example.test/product' }],
    official_snapshot: { code: 'HSH-BCH-85537M' },
    inclusive_of_taxes: true,
    verification_timestamp: '2026-01-01T00:00:00.000Z',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  });

  assert.equal(product._id, PRODUCT_ID);
  assert.equal(product.id, PRODUCT_ID);
  assert.equal(product.category, CATEGORY_ID);
  assert.equal(product.warrantyId, WARRANTY_ID);
  assert.equal(product.mrp, 3500);
  assert.equal(product.warrantyDurationYears, 10);
  assert.equal(product.inclusiveOfTaxes, true);
  assert.equal(product.flowRates.length, 1);
  assert.equal(product.officialSnapshot.code, 'HSH-BCH-85537M');
});

test('productPatchFromInput maps create fields and never IDs/timestamps', () => {
  const patch = productPatchFromInput({
    productCode: 'CODE-1',
    name: 'Product',
    category: CATEGORY_ID,
    warrantyId: WARRANTY_ID,
    mrp: '4500',
    flowRates: [{ pressure: '1 Bar', rate: '10 L/min' }],
    sourceUrls: [{ label: 'Official', url: 'https://example.test' }],
    officialSnapshot: { code: 'CODE-1' },
    unverifiedFields: ['finish'],
    features: [{ heading: 'Feature', description: 'Description' }],
    inclusiveOfTaxes: false,
    verificationTimestamp: '2026-01-01T00:00:00.000Z',
  });

  assert.equal(patch.product_code, 'CODE-1');
  assert.equal(patch.category_id, CATEGORY_ID);
  assert.equal(patch.warranty_id, WARRANTY_ID);
  assert.equal(patch.mrp, 4500);
  assert.equal(patch.flow_rates.length, 1);
  assert.equal(patch.source_urls.length, 1);
  assert.equal(patch.official_snapshot.code, 'CODE-1');
  assert.deepEqual(patch.unverified_fields, ['finish']);
  assert.equal(patch.features.length, 1);
  assert.equal(patch.inclusive_of_taxes, false);
  assert.equal(patch.verification_timestamp, '2026-01-01T00:00:00.000Z');
  assert.equal(patch.id, undefined);
  assert.equal(patch.created_at, undefined);
  assert.equal(patch.updated_at, undefined);
});

test('productPatchFromInput partial update only includes supplied fields', () => {
  const patch = productPatchFromInput({ name: 'Updated name' }, { partial: true });
  assert.deepEqual(patch, { name: 'Updated name' });
});

test('mapPosterRow maps the API fields', () => {
  const poster = mapPosterRow({
    id: '44444444-4444-4444-8444-444444444444',
    product_id: PRODUCT_ID,
    product_code: 'CODE-1',
    product_name: 'Product',
    range: 'Range',
    format: 'pdf',
    config: { productCode: 'CODE-1' },
    logo_url: '/api/logo/test.png',
    dealer_name: 'Dealer',
    customer_care_number: '1800-120-332222',
    verification_status: 'verified',
    file_url: '/files/test.pdf',
    file_name: 'test.pdf',
    status: 'generated',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  });

  assert.equal(poster._id, '44444444-4444-4444-8444-444444444444');
  assert.equal(poster.product, PRODUCT_ID);
  assert.equal(poster.logoUrl, '/api/logo/test.png');
  assert.equal(poster.fileUrl, '/files/test.pdf');
  assert.equal(poster.config.productCode, 'CODE-1');
});

test('mapSettingsRow and the reference tables map their fields', () => {
  const settings = mapSettingsRow({
    key: 'application',
    dealer_logo: { filename: '', url: '', uploadedAt: null },
    dealer_name: 'Dealer',
    customer_care_number: '1800-120-332222',
  });
  assert.equal(settings._id, 'application');
  assert.equal(settings.key, 'application');
  assert.equal(settings.dealerLogo.filename, '');

  const category = mapCategoryRow({ id: CATEGORY_ID, name: 'Showers', slug: 'showers' });
  assert.equal(category._id, CATEGORY_ID);
  assert.equal(category.officialSlug, '');

  const warranty = mapWarrantyRow({
    id: WARRANTY_ID,
    category: 'Faucets',
    product_line: 'Jaquar',
    duration_years: '10.00',
    duration_text: '10',
    status: 'verified',
  });
  assert.equal(warranty._id, WARRANTY_ID);
  assert.equal(warranty.durationYears, 10);

  const record = mapVerificationRecordRow({
    id: '55555555-5555-4555-8555-555555555555',
    product_id: PRODUCT_ID,
    field: 'warranty',
    status: 'verified',
    source_url: 'https://example.test/warranty',
    value: '10 Years',
  });
  assert.equal(record.product, PRODUCT_ID);
  assert.equal(record.sourceUrl, 'https://example.test/warranty');
  assert.equal(record.value, '10 Years');
});
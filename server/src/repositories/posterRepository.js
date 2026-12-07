import { supabaseFrom, assertSupabase } from './supabaseQuery.js';

export function mapPosterRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    product: row.product_id,
    productCode: row.product_code,
    productName: row.product_name || '',
    range: row.range || '',
    format: row.format,
    config: row.config || {},
    logoUrl: row.logo_url || '',
    dealerName: row.dealer_name || '',
    customerCareNumber: row.customer_care_number || '1800-120-332222',
    verificationStatus: row.verification_status || 'unverified',
    fileUrl: row.file_url || '',
    fileName: row.file_name || '',
    status: row.status || 'generated',
    error: row.error || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function posterPatchFromInput(input, { partial = false } = {}) {
  const row = {};

  const set = (inputKey, column, transform = (value) => value) => {
    if (partial && input[inputKey] === undefined) return;
    const value = transform(input[inputKey]);
    if (value === undefined) return;
    row[column] = value;
  };

  set('product', 'product_id', (value) => value ?? null);
  set('productCode', 'product_code', (value) => value ?? '');
  set('productName', 'product_name', (value) => value ?? '');
  set('range', 'range', (value) => value ?? '');
  set('format', 'format', (value) => value);
  set('config', 'config', (value) => value ?? {});
  set('logoUrl', 'logo_url', (value) => value ?? '');
  set('dealerName', 'dealer_name', (value) => value ?? '');
  set('customerCareNumber', 'customer_care_number', (value) => value ?? '1800-120-332222');
  set('verificationStatus', 'verification_status', (value) => value ?? 'unverified');
  set('fileUrl', 'file_url', (value) => value ?? '');
  set('fileName', 'file_name', (value) => value ?? '');
  set('status', 'status', (value) => value ?? 'generated');
  set('error', 'error', (value) => value ?? '');

  return row;
}

export async function createPoster(input) {
  const row = posterPatchFromInput(input, { partial: false });
  if (!row.product_id || !row.product_code || !row.format) {
    throw new Error('Product, product code and format are required');
  }

  const data = assertSupabase(await supabaseFrom('posters').insert(row).select().single(), 'create poster');
  return mapPosterRow(data);
}

export async function findPosterById(id) {
  const data = assertSupabase(
    await supabaseFrom('posters').select('*').eq('id', id).maybeSingle(),
    'get poster'
  );
  return data ? mapPosterRow(data) : null;
}

export async function updatePoster(id, patch) {
  const changes = posterPatchFromInput(patch, { partial: true });
  if (Object.keys(changes).length === 0) return findPosterById(id);

  const data = assertSupabase(
    await supabaseFrom('posters').update(changes).eq('id', id).select().maybeSingle(),
    'update poster'
  );
  return data ? mapPosterRow(data) : null;
}

export async function listPosters() {
  const data = assertSupabase(
    await supabaseFrom('posters').select('*').order('created_at', { ascending: false }).limit(200),
    'list posters'
  );
  return (data || []).map(mapPosterRow);
}

export async function deletePoster(id) {
  const data = assertSupabase(
    await supabaseFrom('posters').delete().eq('id', id).select().maybeSingle(),
    'delete poster'
  );
  return data ? mapPosterRow(data) : null;
}
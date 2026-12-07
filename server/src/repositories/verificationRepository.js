import { supabaseFrom, assertSupabase } from './supabaseQuery.js';

export function mapVerificationRecordRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    product: row.product_id,
    field: row.field,
    status: row.status,
    sourceUrl: row.source_url || '',
    sourceLabel: row.source_label || '',
    value: row.value || '',
    verifiedAt: row.verified_at,
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listVerificationRecords(productId) {
  const data = assertSupabase(
    await supabaseFrom('verification_records')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false }),
    'list verification records'
  );
  return (data || []).map(mapVerificationRecordRow);
}

export async function insertVerificationRecords(records) {
  const rows = (records || []).map((record) => {
    const row = {
      field: record.field,
      status: record.status,
      source_url: record.sourceUrl ?? record.source_url ?? '',
      source_label: record.sourceLabel ?? record.source_label ?? '',
      value: record.value ?? '',
      verified_at: record.verifiedAt ?? record.verified_at ?? null,
      notes: record.notes ?? '',
    };

    if (record.product !== undefined) row.product_id = record.product;
    else if (record.product_id !== undefined) row.product_id = record.product_id;

    return row;
  });

  const data = assertSupabase(
    await supabaseFrom('verification_records').insert(rows).select(),
    'insert verification records'
  );
  return (data || []).map(mapVerificationRecordRow);
}
import { supabaseFrom, assertSupabase } from './supabaseQuery.js';

export function mapWarrantyRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    category: row.category,
    productLine: row.product_line || '',
    durationYears: Number(row.duration_years) || 0,
    durationText: row.duration_text || '',
    description: row.description || '',
    sourceUrl: row.source_url || '',
    status: row.status,
    conditions: row.conditions || [],
    active: row.active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listWarranties() {
  const data = assertSupabase(
    await supabaseFrom('warranties')
      .select('*')
      .eq('active', true)
      .order('category', { ascending: true })
      .order('product_line', { ascending: true }),
    'list warranties'
  );
  return (data || []).map(mapWarrantyRow);
}

export async function findWarrantyById(id) {
  const data = assertSupabase(
    await supabaseFrom('warranties').select('*').eq('id', id).maybeSingle(),
    'get warranty'
  );
  return data ? mapWarrantyRow(data) : null;
}
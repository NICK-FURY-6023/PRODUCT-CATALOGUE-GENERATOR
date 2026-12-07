import { supabaseFrom, assertSupabase } from './supabaseQuery.js';

export function mapCategoryRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    officialSlug: row.official_slug || '',
    active: row.active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function listCategories() {
  const data = assertSupabase(
    await supabaseFrom('product_categories').select('*').order('name', { ascending: true }),
    'list categories'
  );
  return (data || []).map(mapCategoryRow);
}

export async function findCategoryById(id) {
  const data = assertSupabase(
    await supabaseFrom('product_categories').select('*').eq('id', id).maybeSingle(),
    'get category'
  );
  return data ? mapCategoryRow(data) : null;
}
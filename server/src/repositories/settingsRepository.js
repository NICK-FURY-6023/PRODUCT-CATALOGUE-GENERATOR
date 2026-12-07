import { supabaseFrom, assertSupabase } from './supabaseQuery.js';

export function mapSettingsRow(row) {
  if (!row) return null;
  return {
    _id: row.key,
    id: row.key,
    key: row.key,
    dealerLogo: row.dealer_logo || { filename: '', url: '', uploadedAt: null },
    dealerName: row.dealer_name || '',
    customerCareNumber: row.customer_care_number || '1800-120-332222',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getSettings() {
  const query = supabaseFrom('application_settings').select('*').eq('key', 'application').maybeSingle();
  const data = assertSupabase(await query, 'get settings');
  if (data) return mapSettingsRow(data);

  const inserted = assertSupabase(
    await supabaseFrom('application_settings').insert({ key: 'application' }).select().single(),
    'create settings'
  );
  return mapSettingsRow(inserted);
}

export async function upsertSettings(patch) {
  const row = { key: 'application' };
  if (patch.dealerLogo !== undefined) row.dealer_logo = patch.dealerLogo;
  if (patch.dealerName !== undefined) row.dealer_name = patch.dealerName;
  if (patch.customerCareNumber !== undefined) row.customer_care_number = patch.customerCareNumber;

  const data = assertSupabase(
    await supabaseFrom('application_settings').upsert(row, { onConflict: 'key' }).select().single(),
    'update settings'
  );
  return mapSettingsRow(data);
}
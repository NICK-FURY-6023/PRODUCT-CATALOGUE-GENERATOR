import {
  getSettings as getApplicationSettings,
  upsertSettings as upsertApplicationSettings,
} from '../repositories/settingsRepository.js';

const OFFICIAL_CARE_NUMBER = '1800-120-332222';

export async function getSettings() {
  return getApplicationSettings();
}

export async function updateSettings(input) {
  const source = input || {};
  const current = await getApplicationSettings();
  const safe = {};

  if (source.dealerName !== undefined) {
    safe.dealerName = String(source.dealerName).trim().slice(0, 120);
  }

  if (source.dealerLogo !== undefined) {
    const logo = source.dealerLogo || {};
    safe.dealerLogo = {
      filename: String(logo.filename || '').slice(0, 255),
      url: String(logo.url || '').slice(0, 500),
      uploadedAt: logo.uploadedAt ? new Date(logo.uploadedAt) : null,
    };
  }

  // The poster footer is fixed to the official Jaquar assistance number. Any
  // attempt to store a different contact line is ignored.
  if (current?.customerCareNumber !== OFFICIAL_CARE_NUMBER) {
    safe.customerCareNumber = OFFICIAL_CARE_NUMBER;
  }

  if (Object.keys(safe).length === 0) {
    return current;
  }

  return upsertApplicationSettings(safe);
}

export default { getSettings, updateSettings };

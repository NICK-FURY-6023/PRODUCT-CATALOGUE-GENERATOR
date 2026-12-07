import ApplicationSettings from '../models/ApplicationSettings.js';

const OFFICIAL_CARE_NUMBER = '1800-120-332222';

export async function getSettings() {
  let settings = await ApplicationSettings.findOne({ key: 'application' }).lean();
  if (!settings) {
    settings = await ApplicationSettings.create({ key: 'application' });
  }
  return settings;
}

export async function updateSettings(input) {
  const source = input || {};
  const current = await ApplicationSettings.findOne({ key: 'application' }).lean();
  const safe = {};

  if (source.dealerName !== undefined) {
    safe.dealerName = String(source.dealerName).trim().slice(0, 120);
  }

  // The poster footer is fixed to the official Jaquar assistance number. Any
  // attempt to store a different contact line is ignored.
  if (current?.customerCareNumber !== OFFICIAL_CARE_NUMBER) {
    safe.customerCareNumber = OFFICIAL_CARE_NUMBER;
  }

  const options = { upsert: true, new: true };
  if (Object.keys(safe).length === 0) {
    return ApplicationSettings.findOneAndUpdate({ key: 'application' }, {}, options);
  }
  return ApplicationSettings.findOneAndUpdate({ key: 'application' }, { $set: safe }, options);
}

export default { getSettings, updateSettings };

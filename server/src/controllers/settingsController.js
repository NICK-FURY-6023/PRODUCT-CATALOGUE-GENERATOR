import * as settingsService from '../services/settingsService.js';

const getSettings = async (req, res, next) => {
  try {
    const data = await settingsService.getSettings();
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateSettings = async (req, res, next) => {
  try {
    const data = await settingsService.updateSettings(req.body || {});
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export default { getSettings, updateSettings };

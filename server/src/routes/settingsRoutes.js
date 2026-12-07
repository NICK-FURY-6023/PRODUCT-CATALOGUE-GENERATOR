import { Router } from 'express';
import settingsController from '../controllers/settingsController.js';

import { settingsUpdateValidation, validate } from '../middleware/validate.js';

const router = Router();

router.get('/', settingsController.getSettings);
router.put('/', settingsUpdateValidation, validate, settingsController.updateSettings);

export default router;

import { Router } from 'express';
import warrantyController from '../controllers/warrantyController.js';
import { warrantyVerifyValidation, validate } from '../middleware/validate.js';

const router = Router();

router.post('/verify', warrantyVerifyValidation, validate, warrantyController.verifyWarranty);
router.get('/', warrantyController.getWarranties);
router.get('/categories', warrantyController.getWarrantyCategories);

export default router;

import { Router } from 'express';
import productController from '../controllers/productController.js';
import { parsePastedProductValidation, verifyProductValidation, productCreateValidation, productUpdateValidation, idParamValidation, listQueryValidation, validate } from '../middleware/validate.js';

const router = Router();

router.post('/parse', parsePastedProductValidation, validate, productController.parsePastedProduct);
router.post('/verify', verifyProductValidation, validate, productController.verifyOfficialProduct);
router.get('/', listQueryValidation, validate, productController.listProducts);
router.post('/', productCreateValidation, validate, productController.createProduct);
router.get('/:id', idParamValidation, validate, productController.getProduct);
router.put('/:id', productUpdateValidation, validate, productController.updateProduct);
router.delete('/:id', idParamValidation, validate, productController.deleteProduct);
router.post('/:id/duplicate', idParamValidation, validate, productController.duplicateProduct);

export default router;

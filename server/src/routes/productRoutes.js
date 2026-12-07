import { Router } from 'express';
import productController from '../controllers/productController.js';
import { parsePastedProductValidation, verifyProductValidation, productCreateValidation, productUpdateValidation, idParamValidation, listQueryValidation } from '../middleware/validate.js';

const router = Router();

router.post('/parse', parsePastedProductValidation, productController.parsePastedProduct);
router.post('/verify', verifyProductValidation, productController.verifyOfficialProduct);
router.get('/', listQueryValidation, productController.listProducts);
router.post('/', productCreateValidation, productController.createProduct);
router.get('/:id', idParamValidation, productController.getProduct);
router.put('/:id', productUpdateValidation, productController.updateProduct);
router.delete('/:id', idParamValidation, productController.deleteProduct);
router.post('/:id/duplicate', idParamValidation, productController.duplicateProduct);

export default router;

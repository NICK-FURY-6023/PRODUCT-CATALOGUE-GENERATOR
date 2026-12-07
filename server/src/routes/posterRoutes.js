import { Router } from 'express';
import posterController from '../controllers/posterController.js';
import { posterGenerateValidation, posterExportValidation, idParamValidation, validate } from '../middleware/validate.js';

const router = Router();

router.post('/generate', posterGenerateValidation, validate, posterController.generatePoster);
router.post('/export/pdf', posterExportValidation, validate, posterController.exportPosterPdf);
router.post('/export/png', posterExportValidation, validate, posterController.exportPosterPng);
router.get('/', posterController.listPosters);
router.get('/:id', idParamValidation, validate, posterController.getPoster);
router.delete('/:id', idParamValidation, validate, posterController.deletePoster);
router.get('/download/:filename', posterController.downloadPosterFile);

export default router;

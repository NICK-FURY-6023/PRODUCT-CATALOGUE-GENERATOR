import { Router } from 'express';
import posterController from '../controllers/posterController.js';
import { posterGenerateValidation, posterExportValidation } from '../middleware/validate.js';

const router = Router();

router.post('/generate', posterGenerateValidation, posterController.generatePoster);
router.post('/export/pdf', posterExportValidation, posterController.exportPosterPdf);
router.post('/export/png', posterExportValidation, posterController.exportPosterPng);
router.get('/', posterController.listPosters);
router.get('/:id', posterController.getPoster);
router.delete('/:id', posterController.deletePoster);
router.get('/download/:filename', posterController.downloadPosterFile);

export default router;

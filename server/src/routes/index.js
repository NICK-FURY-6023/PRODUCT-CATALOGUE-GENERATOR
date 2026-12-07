import { Router } from 'express';
import productRoutes from './productRoutes.js';
import warrantyRoutes from './warrantyRoutes.js';
import posterRoutes from './posterRoutes.js';
import logoRoutes from './logoRoutes.js';
import settingsRoutes from './settingsRoutes.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', uptime: process.uptime(), time: new Date().toISOString() } });
});

router.use('/products', productRoutes);
router.use('/warranty', warrantyRoutes);
router.use('/posters', posterRoutes);
router.use('/logo', logoRoutes);
router.use('/settings', settingsRoutes);

export default router;

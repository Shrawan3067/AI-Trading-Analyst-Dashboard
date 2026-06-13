import { Router } from 'express';
import { analyticsController } from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, analyticsController.getAnalytics);
router.get('/electricity', authenticate, analyticsController.getElectricityAnalytics);
router.get('/gas', authenticate, analyticsController.getGasAnalytics);
router.get('/carbon', authenticate, analyticsController.getCarbonAnalytics);
router.get('/demand', authenticate, analyticsController.getDemandAnalytics);
router.get('/supply', authenticate, analyticsController.getSupplyAnalytics);

export default router;

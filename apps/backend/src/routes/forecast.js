import { Router } from 'express';
import { forecastController } from '../controllers/forecastController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, forecastController.getForecasts);
router.get('/electricity', authenticate, forecastController.getElectricityForecast);
router.get('/gas', authenticate, forecastController.getGasForecast);
router.get('/demand', authenticate, forecastController.getDemandForecast);
router.get('/supply', authenticate, forecastController.getSupplyForecast);
router.post('/generate', authenticate, forecastController.generateForecast);

export default router;

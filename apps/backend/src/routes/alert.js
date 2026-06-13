import { Router } from 'express';
import { alertController } from '../controllers/alertController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, alertController.getAlerts);
router.get('/:id', authenticate, alertController.getAlertById);
router.post('/', authenticate, authorize('ADMIN', 'ANALYST'), alertController.createAlert);
router.put('/:id', authenticate, authorize('ADMIN', 'ANALYST'), alertController.updateAlert);
router.delete('/:id', authenticate, authorize('ADMIN'), alertController.deleteAlert);
router.post('/:id/resolve', authenticate, alertController.resolveAlert);
router.post('/:id/dismiss', authenticate, alertController.dismissAlert);

export default router;

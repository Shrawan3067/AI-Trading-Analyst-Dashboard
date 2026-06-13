import { Router } from 'express';
import { reportController } from '../controllers/reportController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, reportController.getReports);
router.get('/:id', authenticate, reportController.getReportById);
router.post('/', authenticate, authorize('ADMIN', 'ANALYST'), reportController.createReport);
router.put('/:id', authenticate, authorize('ADMIN', 'ANALYST'), reportController.updateReport);
router.delete('/:id', authenticate, authorize('ADMIN'), reportController.deleteReport);
router.post('/:id/publish', authenticate, authorize('ADMIN'), reportController.publishReport);

export default router;

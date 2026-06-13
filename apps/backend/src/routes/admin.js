import { Router } from 'express';
import { adminController } from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/users', authenticate, authorize('ADMIN'), adminController.getUsers);
router.get('/users/:id', authenticate, authorize('ADMIN'), adminController.getUserById);
router.put('/users/:id', authenticate, authorize('ADMIN'), adminController.updateUser);
router.delete('/users/:id', authenticate, authorize('ADMIN'), adminController.deleteUser);
router.get('/audit-logs', authenticate, authorize('ADMIN'), adminController.getAuditLogs);
router.get('/health', adminController.getSystemHealth);

export default router;

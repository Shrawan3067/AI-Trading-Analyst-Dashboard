import { Router } from 'express';
import { chatController } from '../controllers/chatController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/message', authenticate, chatController.sendMessage);
router.get('/sessions', authenticate, chatController.getSessions);
router.get('/sessions/:id', authenticate, chatController.getSessionById);
router.delete('/sessions/:id', authenticate, chatController.deleteSession);

export default router;

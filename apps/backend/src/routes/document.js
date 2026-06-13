import { Router } from 'express';
import { documentController } from '../controllers/documentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import multer from 'multer';

const upload = multer({ storage: multer.memoryStorage() });

const router = Router();

router.post('/upload', authenticate, authorize('ADMIN', 'ANALYST'), upload.single('file'), documentController.uploadDocument);
router.get('/', authenticate, documentController.getDocuments);
router.get('/:id', authenticate, documentController.getDocumentById);
router.delete('/:id', authenticate, authorize('ADMIN'), documentController.deleteDocument);
router.post('/search', authenticate, documentController.searchDocuments);

export default router;

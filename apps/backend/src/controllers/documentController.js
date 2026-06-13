import { documentService } from '../services/documentService.js';
import { logger } from '../utils/logger.js';

export const documentController = {
  async uploadDocument(req, res, next) {
    try {
      const file = req.file;
      const uploadedBy = req.user?.id;

      if (!file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const document = await documentService.uploadDocument(
        file.buffer,
        file.originalname,
        uploadedBy
      );

      res.status(201).json(document);
    } catch (error) {
      logger.error('Upload document controller error:', error);
      next(error);
    }
  },

  async getDocuments(req, res, next) {
    try {
      const documents = await documentService.getDocuments();
      res.json(documents);
    } catch (error) {
      logger.error('Get documents controller error:', error);
      next(error);
    }
  },

  async getDocumentById(req, res, next) {
    try {
      const { id } = req.params;
      const document = await documentService.getDocumentById(id);
      res.json(document);
    } catch (error) {
      logger.error('Get document by id controller error:', error);
      next(error);
    }
  },

  async deleteDocument(req, res, next) {
    try {
      const { id } = req.params;
      const result = await documentService.deleteDocument(id);
      res.json(result);
    } catch (error) {
      logger.error('Delete document controller error:', error);
      next(error);
    }
  },

  async searchDocuments(req, res, next) {
    try {
      const { query } = req.body;
      const results = await documentService.searchDocuments(query);
      res.json(results);
    } catch (error) {
      logger.error('Search documents controller error:', error);
      next(error);
    }
  },
};

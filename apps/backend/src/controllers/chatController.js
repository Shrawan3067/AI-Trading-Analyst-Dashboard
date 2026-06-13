import { chatService } from '../services/chatService.js';
import { logger } from '../utils/logger.js';

export const chatController = {
  async sendMessage(req, res, next) {
    try {
      const { message, sessionId } = req.body;
      const userId = req.user?.id;
      const result = await chatService.sendMessage(userId, message, sessionId);
      res.json(result);
    } catch (error) {
      logger.error('Send message controller error:', error);
      next(error);
    }
  },

  async getSessions(req, res, next) {
    try {
      const userId = req.user?.id;
      const sessions = await chatService.getSessions(userId);
      res.json(sessions);
    } catch (error) {
      logger.error('Get sessions controller error:', error);
      next(error);
    }
  },

  async getSessionById(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const session = await chatService.getSessionById(id, userId);
      res.json(session);
    } catch (error) {
      logger.error('Get session by id controller error:', error);
      next(error);
    }
  },

  async deleteSession(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const result = await chatService.deleteSession(id, userId);
      res.json(result);
    } catch (error) {
      logger.error('Delete session controller error:', error);
      next(error);
    }
  },
};

import { userService } from '../services/userService.js';
import { logger } from '../utils/logger.js';

export const userController = {
  async getProfile(req, res, next) {
    try {
      const userId = req.user?.id;
      const profile = await userService.getProfile(userId);
      res.json(profile);
    } catch (error) {
      logger.error('Get profile controller error:', error);
      next(error);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const userId = req.user?.id;
      const data = req.body;
      const profile = await userService.updateProfile(userId, data);
      res.json(profile);
    } catch (error) {
      logger.error('Update profile controller error:', error);
      next(error);
    }
  },

  async changePassword(req, res, next) {
    try {
      const userId = req.user?.id;
      const { currentPassword, newPassword } = req.body;
      const result = await userService.changePassword(userId, currentPassword, newPassword);
      res.json(result);
    } catch (error) {
      logger.error('Change password controller error:', error);
      next(error);
    }
  },

  async getPreferences(req, res, next) {
    try {
      const userId = req.user?.id;
      const preferences = await userService.getPreferences(userId);
      res.json(preferences);
    } catch (error) {
      logger.error('Get preferences controller error:', error);
      next(error);
    }
  },

  async updatePreferences(req, res, next) {
    try {
      const userId = req.user?.id;
      const data = req.body;
      const preferences = await userService.updatePreferences(userId, data);
      res.json(preferences);
    } catch (error) {
      logger.error('Update preferences controller error:', error);
      next(error);
    }
  },
};

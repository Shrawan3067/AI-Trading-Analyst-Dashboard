import { adminService } from '../services/adminService.js';
import { logger } from '../utils/logger.js';

export const adminController = {
  async getUsers(req, res, next) {
    try {
      const { role } = req.query;
      const users = await adminService.getUsers(role);
      res.json(users);
    } catch (error) {
      logger.error('Get users controller error:', error);
      next(error);
    }
  },

  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await adminService.getUserById(id);
      res.json(user);
    } catch (error) {
      logger.error('Get user by id controller error:', error);
      next(error);
    }
  },

  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const data = req.body;
      const user = await adminService.updateUser(id, data);
      res.json(user);
    } catch (error) {
      logger.error('Update user controller error:', error);
      next(error);
    }
  },

  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      const result = await adminService.deleteUser(id);
      res.json(result);
    } catch (error) {
      logger.error('Delete user controller error:', error);
      next(error);
    }
  },

  async getAuditLogs(req, res, next) {
    try {
      const { limit = 100 } = req.query;
      const logs = await adminService.getAuditLogs(Number(limit));
      res.json(logs);
    } catch (error) {
      logger.error('Get audit logs controller error:', error);
      next(error);
    }
  },

  async getSystemHealth(req, res, next) {
    try {
      const health = await adminService.getSystemHealth();
      res.json(health);
    } catch (error) {
      logger.error('Get system health controller error:', error);
      next(error);
    }
  },
};

import { alertService } from '../services/alertService.js';
import { logger } from '../utils/logger.js';

export const alertController = {
  async getAlerts(req, res, next) {
    try {
      const { status, type } = req.query;
      const alerts = await alertService.getAlerts(status, type);
      res.json(alerts);
    } catch (error) {
      logger.error('Alerts controller error:', error);
      next(error);
    }
  },

  async getAlertById(req, res, next) {
    try {
      const { id } = req.params;
      const alert = await alertService.getAlertById(id);
      res.json(alert);
    } catch (error) {
      logger.error('Alert by id controller error:', error);
      next(error);
    }
  },

  async createAlert(req, res, next) {
    try {
      const data = req.body;
      const alert = await alertService.createAlert(data);
      res.status(201).json(alert);
    } catch (error) {
      logger.error('Create alert controller error:', error);
      next(error);
    }
  },

  async updateAlert(req, res, next) {
    try {
      const { id } = req.params;
      const data = req.body;
      const alert = await alertService.updateAlert(id, data);
      res.json(alert);
    } catch (error) {
      logger.error('Update alert controller error:', error);
      next(error);
    }
  },

  async deleteAlert(req, res, next) {
    try {
      const { id } = req.params;
      const result = await alertService.deleteAlert(id);
      res.json(result);
    } catch (error) {
      logger.error('Delete alert controller error:', error);
      next(error);
    }
  },

  async resolveAlert(req, res, next) {
    try {
      const { id } = req.params;
      const alert = await alertService.resolveAlert(id);
      res.json(alert);
    } catch (error) {
      logger.error('Resolve alert controller error:', error);
      next(error);
    }
  },

  async dismissAlert(req, res, next) {
    try {
      const { id } = req.params;
      const alert = await alertService.dismissAlert(id);
      res.json(alert);
    } catch (error) {
      logger.error('Dismiss alert controller error:', error);
      next(error);
    }
  },
};

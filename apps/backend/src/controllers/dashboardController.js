import { dashboardService } from '../services/dashboardService.js';
import { logger } from '../utils/logger.js';

export const dashboardController = {
  async getDashboardMetrics(req, res, next) {
    try {
      const metrics = await dashboardService.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      logger.error('Dashboard metrics controller error:', error);
      next(error);
    }
  },

  async getOverview(req, res, next) {
    try {
      const overview = await dashboardService.getOverview();
      res.json(overview);
    } catch (error) {
      logger.error('Overview controller error:', error);
      next(error);
    }
  },
};

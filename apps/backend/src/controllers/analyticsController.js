import { analyticsService } from '../services/analyticsService.js';
import { logger } from '../utils/logger.js';

export const analyticsController = {
  async getAnalytics(req, res, next) {
    try {
      const { period = 'daily', region } = req.query;
      const analytics = await analyticsService.getAnalytics(period, region);
      res.json(analytics);
    } catch (error) {
      logger.error('Analytics controller error:', error);
      next(error);
    }
  },

  async getElectricityAnalytics(req, res, next) {
    try {
      const { period = 'daily', region } = req.query;
      const analytics = await analyticsService.getElectricityAnalytics(period, region);
      res.json(analytics);
    } catch (error) {
      logger.error('Electricity analytics controller error:', error);
      next(error);
    }
  },

  async getGasAnalytics(req, res, next) {
    try {
      const { period = 'daily', region } = req.query;
      const analytics = await analyticsService.getGasAnalytics(period, region);
      res.json(analytics);
    } catch (error) {
      logger.error('Gas analytics controller error:', error);
      next(error);
    }
  },

  async getCarbonAnalytics(req, res, next) {
    try {
      const { period = 'daily', region } = req.query;
      const analytics = await analyticsService.getCarbonAnalytics(period, region);
      res.json(analytics);
    } catch (error) {
      logger.error('Carbon analytics controller error:', error);
      next(error);
    }
  },

  async getDemandAnalytics(req, res, next) {
    try {
      const { period = 'daily', region } = req.query;
      const analytics = await analyticsService.getDemandAnalytics(period, region);
      res.json(analytics);
    } catch (error) {
      logger.error('Demand analytics controller error:', error);
      next(error);
    }
  },

  async getSupplyAnalytics(req, res, next) {
    try {
      const { period = 'daily', region } = req.query;
      const analytics = await analyticsService.getSupplyAnalytics(period, region);
      res.json(analytics);
    } catch (error) {
      logger.error('Supply analytics controller error:', error);
      next(error);
    }
  },
};

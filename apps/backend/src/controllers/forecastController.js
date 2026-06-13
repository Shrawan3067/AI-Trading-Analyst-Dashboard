import { forecastService } from '../services/forecastService.js';
import { logger } from '../utils/logger.js';

export const forecastController = {
  async getForecasts(req, res, next) {
    try {
      const { type, region } = req.query;
      const forecasts = await forecastService.getForecasts(type, region);
      res.json(forecasts);
    } catch (error) {
      logger.error('Forecasts controller error:', error);
      next(error);
    }
  },

  async getElectricityForecast(req, res, next) {
    try {
      const { region } = req.query;
      const forecast = await forecastService.getElectricityForecast(region);
      res.json(forecast);
    } catch (error) {
      logger.error('Electricity forecast controller error:', error);
      next(error);
    }
  },

  async getGasForecast(req, res, next) {
    try {
      const { region } = req.query;
      const forecast = await forecastService.getGasForecast(region);
      res.json(forecast);
    } catch (error) {
      logger.error('Gas forecast controller error:', error);
      next(error);
    }
  },

  async getDemandForecast(req, res, next) {
    try {
      const { region } = req.query;
      const forecast = await forecastService.getDemandForecast(region);
      res.json(forecast);
    } catch (error) {
      logger.error('Demand forecast controller error:', error);
      next(error);
    }
  },

  async getSupplyForecast(req, res, next) {
    try {
      const { region } = req.query;
      const forecast = await forecastService.getSupplyForecast(region);
      res.json(forecast);
    } catch (error) {
      logger.error('Supply forecast controller error:', error);
      next(error);
    }
  },

  async generateForecast(req, res, next) {
    try {
      const { type, region } = req.body;
      const result = await forecastService.generateForecast(type, region);
      res.json(result);
    } catch (error) {
      logger.error('Generate forecast controller error:', error);
      next(error);
    }
  },
};

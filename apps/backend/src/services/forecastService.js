import prisma from '../config/database.js';
import { cacheGet, cacheSet, cacheDeletePattern } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export class ForecastService {
  async getForecasts(type, region) {
    try {
      const cacheKey = `forecasts:${type || 'all'}:${region || 'all'}`;
      const cached = await cacheGet(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const where = {};
      if (type) where.type = type;
      if (region) where.region = region;

      const forecasts = await prisma.marketForecast.findMany({
        where,
        orderBy: { forecastDate: 'desc' },
        take: 100,
      });

      // Cache for 15 minutes
      await cacheSet(cacheKey, JSON.stringify(forecasts), 900);

      return forecasts;
    } catch (error) {
      logger.error('Get forecasts error:', error);
      throw error;
    }
  }

  async getElectricityForecast(region) {
    try {
      const where = { type: 'electricity' };
      if (region) where.region = region;

      const forecasts = await prisma.marketForecast.findMany({
        where,
        orderBy: { forecastDate: 'asc' },
        take: 48, // Next 48 hours
      });

      console.log(`Electricity forecast query result: ${forecasts.length} records found`);
      console.log(`Sample forecast:`, forecasts[0]);

      const formatted = this.formatForecastData('electricity', forecasts);
      console.log(`Formatted forecast:`, formatted);

      return formatted;
    } catch (error) {
      logger.error('Get electricity forecast error:', error);
      throw error;
    }
  }

  async getGasForecast(region) {
    try {
      const where = { type: 'gas' };
      if (region) where.region = region;

      const forecasts = await prisma.marketForecast.findMany({
        where,
        orderBy: { forecastDate: 'asc' },
        take: 48,
      });

      console.log(`Gas forecast query result: ${forecasts.length} records found`);

      return this.formatForecastData('gas', forecasts);
    } catch (error) {
      logger.error('Get gas forecast error:', error);
      throw error;
    }
  }

  async getDemandForecast(region) {
    try {
      const where = {};
      if (region) where.region = region;

      const forecasts = await prisma.demandForecast.findMany({
        where,
        orderBy: { forecastDate: 'asc' },
        take: 48,
      });

      return {
        type: 'demand',
        region: region || 'all',
        predictions: forecasts.map(f => ({
          timestamp: f.forecastDate,
          predictedValue: f.demand,
          confidence: f.confidence,
        })),
        model: forecasts[0]?.model || 'ensemble',
        accuracy: this.calculateAverageAccuracy(forecasts),
      };
    } catch (error) {
      logger.error('Get demand forecast error:', error);
      throw error;
    }
  }

  async getSupplyForecast(region) {
    try {
      const where = {};
      if (region) where.region = region;

      const forecasts = await prisma.supplyForecast.findMany({
        where,
        orderBy: { forecastDate: 'asc' },
        take: 48,
      });

      return {
        type: 'supply',
        region: region || 'all',
        predictions: forecasts.map(f => ({
          timestamp: f.forecastDate,
          predictedValue: f.supply,
          confidence: f.confidence,
        })),
        model: forecasts[0]?.model || 'ensemble',
        accuracy: this.calculateAverageAccuracy(forecasts),
      };
    } catch (error) {
      logger.error('Get supply forecast error:', error);
      throw error;
    }
  }

  async generateForecast(type, region) {
    try {
      // Get historical data
      const historicalData = await this.getHistoricalData(type, region);
      
      // Generate predictions using linear regression
      const predictions = this.linearRegressionForecast(historicalData);
      
      // Store predictions
      const forecastRecords = predictions.map(p => ({
        type,
        region,
        predictedValue: p.value,
        forecastDate: p.timestamp,
        model: 'linear_regression',
        confidence: 0.85, // Default confidence
      }));

      await prisma.marketForecast.createMany({
        data: forecastRecords,
      });

      // Invalidate cache
      await cacheDeletePattern(`forecasts:${type}:*`);

      logger.info(`Generated ${type} forecast for ${region}`);
      return { message: 'Forecast generated successfully', count: predictions.length };
    } catch (error) {
      logger.error('Generate forecast error:', error);
      throw error;
    }
  }

  async getHistoricalData(type, region) {
    const modelMap = {
      electricity: prisma.energyPrice,
      gas: prisma.gasPrice,
      carbon: prisma.carbonPrice,
    };

    if (modelMap[type]) {
      return await modelMap[type].findMany({
        where: { region },
        orderBy: { timestamp: 'asc' },
        take: 168, // Last 7 days of hourly data
      });
    }

    return [];
  }

  linearRegressionForecast(data) {
    if (data.length < 2) return [];

    const values = data.map(d => d.price || d.demand || d.supply);
    const n = values.length;
    
    // Calculate linear regression
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += values[i];
      sumXY += i * values[i];
      sumX2 += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Generate predictions for next 48 hours
    const predictions = [];
    const lastTimestamp = data[data.length - 1].timestamp || data[data.length - 1].forecastDate;
    
    for (let i = 1; i <= 48; i++) {
      const predictedValue = slope * (n + i) + intercept;
      const timestamp = new Date(lastTimestamp.getTime() + i * 60 * 60 * 1000);
      predictions.push({
        timestamp,
        value: Math.max(0, predictedValue), // Ensure non-negative
      });
    }
    
    return predictions;
  }

  formatForecastData(type, forecasts) {
    console.log(`formatForecastData called with type: ${type}, forecasts length: ${forecasts.length}`);
    
    if (forecasts.length === 0) {
      console.log('No forecasts to format, returning empty data');
      return {
        type,
        region: 'all',
        predictions: [],
        model: 'ensemble',
        accuracy: 0,
      };
    }
    
    const region = forecasts[0]?.region || 'all';
    
    const formatted = {
      type,
      region,
      predictions: forecasts.map(f => ({
        timestamp: f.forecastDate,
        predictedValue: f.predictedValue,
        confidence: f.accuracy || 0.85,
      })),
      model: forecasts[0]?.model || 'ensemble',
      accuracy: this.calculateAverageAccuracy(forecasts),
    };
    
    console.log(`Formatted data: ${JSON.stringify(formatted).substring(0, 200)}...`);
    return formatted;
  }

  calculateAverageAccuracy(forecasts) {
    if (forecasts.length === 0) return 0;
    
    const accuracies = forecasts
      .filter(f => f.accuracy !== null)
      .map(f => f.accuracy);
    
    if (accuracies.length === 0) return 0;
    
    return accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
  }
}

export const forecastService = new ForecastService();

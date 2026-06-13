import prisma from '../config/database.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export class AnalyticsService {
  async getAnalytics(period = 'daily', region) {
    try {
      const cacheKey = `analytics:${period}:${region || 'all'}`;
      const cached = await cacheGet(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const timeRange = this.getTimeRange(period);

      const [electricityData, gasData, carbonData] = await Promise.all([
        this.getPriceData('electricity', timeRange, region),
        this.getPriceData('gas', timeRange, region),
        this.getPriceData('carbon', timeRange, region),
      ]);

      const analytics = {
        electricity: electricityData,
        gas: gasData,
        carbon: carbonData,
        period,
        generatedAt: new Date(),
      };

      // Cache for different periods based on period type
      const ttl = period === 'daily' ? 300 : period === 'weekly' ? 1800 : 3600;
      await cacheSet(cacheKey, JSON.stringify(analytics), ttl);

      return analytics;
    } catch (error) {
      logger.error('Get analytics error:', error);
      throw error;
    }
  }

  async getElectricityAnalytics(period = 'daily', region) {
    try {
      const timeRange = this.getTimeRange(period);
      return await this.getPriceData('electricity', timeRange, region);
    } catch (error) {
      logger.error('Get electricity analytics error:', error);
      throw error;
    }
  }

  async getGasAnalytics(period = 'daily', region) {
    try {
      const timeRange = this.getTimeRange(period);
      return await this.getPriceData('gas', timeRange, region);
    } catch (error) {
      logger.error('Get gas analytics error:', error);
      throw error;
    }
  }

  async getCarbonAnalytics(period = 'daily', region) {
    try {
      const timeRange = this.getTimeRange(period);
      return await this.getPriceData('carbon', timeRange, region);
    } catch (error) {
      logger.error('Get carbon analytics error:', error);
      throw error;
    }
  }

  async getDemandAnalytics(period = 'daily', region) {
    try {
      const timeRange = this.getTimeRange(period);
      return await this.getForecastData('demand', timeRange, region);
    } catch (error) {
      logger.error('Get demand analytics error:', error);
      throw error;
    }
  }

  async getSupplyAnalytics(period = 'daily', region) {
    try {
      const timeRange = this.getTimeRange(period);
      return await this.getForecastData('supply', timeRange, region);
    } catch (error) {
      logger.error('Get supply analytics error:', error);
      throw error;
    }
  }

  async getPriceData(type, timeRange, region) {
    const modelMap = {
      electricity: prisma.energyPrice,
      gas: prisma.gasPrice,
      carbon: prisma.carbonPrice,
    };

    const model = modelMap[type];
    const where = {
      timestamp: { gte: timeRange.start, lte: timeRange.end },
    };

    if (region) {
      where.region = region;
    }

    const data = await model.findMany({
      where,
      orderBy: { timestamp: 'asc' },
    });

    if (data.length === 0) {
      return this.getEmptyAnalytics(this.getPeriodFromRange(timeRange));
    }

    const values = data.map(d => d.price);
    const movingAverage = this.calculateMovingAverage(values, 7);
    const volatility = this.calculateVolatility(values);
    const percentageChange = this.calculatePercentageChange(values);
    const trend = this.detectTrend(values);

    return {
      period: this.getPeriodFromRange(timeRange),
      movingAverage,
      volatility,
      percentageChange,
      trend,
      dataPoints: data.map(d => ({
        timestamp: d.timestamp,
        value: d.price,
      })),
    };
  }

  async getForecastData(type, timeRange, region) {
    const modelMap = {
      demand: prisma.demandForecast,
      supply: prisma.supplyForecast,
    };

    const model = modelMap[type];
    const where = {
      forecastDate: { gte: timeRange.start, lte: timeRange.end },
    };

    if (region) {
      where.region = region;
    }

    const data = await model.findMany({
      where,
      orderBy: { forecastDate: 'asc' },
    });

    if (data.length === 0) {
      return this.getEmptyAnalytics(this.getPeriodFromRange(timeRange));
    }

    const values = data.map(d => type === 'demand' ? d.demand : d.supply);
    const movingAverage = this.calculateMovingAverage(values, 7);
    const volatility = this.calculateVolatility(values);
    const percentageChange = this.calculatePercentageChange(values);
    const trend = this.detectTrend(values);

    return {
      period: this.getPeriodFromRange(timeRange),
      movingAverage,
      volatility,
      percentageChange,
      trend,
      dataPoints: data.map(d => ({
        timestamp: d.forecastDate,
        value: type === 'demand' ? d.demand : d.supply,
      })),
    };
  }

  calculateMovingAverage(values, window) {
    if (values.length < window) return values.reduce((a, b) => a + b, 0) / values.length;
    
    const recent = values.slice(-window);
    return recent.reduce((a, b) => a + b, 0) / window;
  }

  calculateVolatility(values) {
    if (values.length < 2) return 0;
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    return Math.sqrt(variance);
  }

  calculatePercentageChange(values) {
    if (values.length < 2) return 0;
    const first = values[0];
    const last = values[values.length - 1];
    return ((last - first) / first) * 100;
  }

  detectTrend(values) {
    if (values.length < 3) return 'stable';
    
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    
    const change = ((secondAvg - firstAvg) / firstAvg) * 100;
    
    if (change > 5) return 'up';
    if (change < -5) return 'down';
    return 'stable';
  }

  getTimeRange(period) {
    const end = new Date();
    const start = new Date();

    switch (period) {
      case 'daily':
        start.setHours(start.getHours() - 24);
        break;
      case 'weekly':
        start.setDate(start.getDate() - 7);
        break;
      case 'monthly':
        start.setMonth(start.getMonth() - 1);
        break;
    }

    return { start, end };
  }

  getPeriodFromRange(range) {
    const diffHours = (range.end.getTime() - range.start.getTime()) / (1000 * 60 * 60);
    if (diffHours <= 24) return 'daily';
    if (diffHours <= 168) return 'weekly';
    return 'monthly';
  }

  getEmptyAnalytics(period) {
    return {
      period,
      movingAverage: 0,
      volatility: 0,
      percentageChange: 0,
      trend: 'stable',
      dataPoints: [],
    };
  }
}

export const analyticsService = new AnalyticsService();

import prisma from '../config/database.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { logger } from '../utils/logger.js';

export class DashboardService {
  async getDashboardMetrics() {
    try {
      const cacheKey = 'dashboard:metrics';
      const cached = await cacheGet(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      // Get latest prices
      const [latestElectricity, latestGas, latestCarbon] = await Promise.all([
        prisma.energyPrice.findFirst({
          orderBy: { timestamp: 'desc' },
        }),
        prisma.gasPrice.findFirst({
          orderBy: { timestamp: 'desc' },
        }),
        prisma.carbonPrice.findFirst({
          orderBy: { timestamp: 'desc' },
        }),
      ]);

      // Get latest demand and supply forecasts
      const [latestDemand, latestSupply] = await Promise.all([
        prisma.demandForecast.findFirst({
          orderBy: { forecastDate: 'desc' },
        }),
        prisma.supplyForecast.findFirst({
          orderBy: { forecastDate: 'desc' },
        }),
      ]);

      // Get active alerts
      const activeAlerts = await prisma.marketAlert.count({
        where: { status: 'ACTIVE' },
      });

      // Calculate market sentiment (simplified)
      const marketSentimentScore = this.calculateMarketSentiment(
        latestElectricity?.price || 0,
        latestGas?.price || 0,
        latestCarbon?.price || 0
      );

      // Calculate forecast accuracy
      const forecastAccuracy = await this.calculateForecastAccuracy();

      // Generate AI insights (placeholder)
      const aiInsights = await this.generateAIInsights();

      const metrics = {
        currentElectricityPrice: latestElectricity?.price || 0,
        currentGasPrice: latestGas?.price || 0,
        currentCarbonPrice: latestCarbon?.price || 0,
        currentDemand: latestDemand?.demand || 0,
        currentSupply: latestSupply?.supply || 0,
        marketSentimentScore,
        forecastAccuracy,
        activeAlerts,
        aiInsights,
      };

      // Cache for 5 minutes
      await cacheSet(cacheKey, JSON.stringify(metrics), 300);

      return metrics;
    } catch (error) {
      logger.error('Get dashboard metrics error:', error);
      throw error;
    }
  }

  async getOverview() {
    try {
      const cacheKey = 'dashboard:overview';
      const cached = await cacheGet(cacheKey);

      if (cached) {
        return JSON.parse(cached);
      }

      const [
        totalUsers,
        totalAlerts,
        totalReports,
        totalDocuments,
        recentActivity,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.marketAlert.count(),
        prisma.marketReport.count({ where: { isPublished: true } }),
        prisma.document.count(),
        prisma.auditLog.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { firstName: true, lastName: true } } },
        }),
      ]);

      const overview = {
        totalUsers,
        totalAlerts,
        totalReports,
        totalDocuments,
        recentActivity,
      };

      // Cache for 10 minutes
      await cacheSet(cacheKey, JSON.stringify(overview), 600);

      return overview;
    } catch (error) {
      logger.error('Get overview error:', error);
      throw error;
    }
  }

  calculateMarketSentiment(electricityPrice, gasPrice, carbonPrice) {
    // Simplified sentiment calculation
    const baseScore = 50;
    const priceImpact = (electricityPrice / 100) * 20;
    const gasImpact = (gasPrice / 50) * 15;
    const carbonImpact = (carbonPrice / 80) * 15;
    
    let score = baseScore + priceImpact + gasImpact + carbonImpact;
    return Math.min(Math.max(score, 0), 100);
  }

  async calculateForecastAccuracy() {
    try {
      const forecasts = await prisma.marketForecast.findMany({
        where: { actualValue: { not: null } },
        take: 100,
      });

      if (forecasts.length === 0) return 0;

      const errors = forecasts.map(f => {
        const error = Math.abs(f.predictedValue - (f.actualValue || 0));
        return error / f.predictedValue;
      });

      const meanError = errors.reduce((a, b) => a + b, 0) / errors.length;
      const accuracy = Math.max(0, 1 - meanError) * 100;

      return Math.round(accuracy * 100) / 100;
    } catch (error) {
      logger.error('Calculate forecast accuracy error:', error);
      return 0;
    }
  }

  async generateAIInsights() {
    // Placeholder for AI-generated insights
    // In production, this would call OpenAI API
    return [
      'Electricity prices showing upward trend due to increased demand',
      'Gas prices stable with minor fluctuations expected',
      'Carbon emission prices rising as EU regulations tighten',
      'Renewable energy generation at 45% of total supply',
      'Weather patterns indicate potential demand spike next week',
    ];
  }
}

export const dashboardService = new DashboardService();

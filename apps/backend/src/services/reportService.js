import prisma from '../config/database.js';
import { logger } from '../utils/logger.js';

export class ReportService {
  async getReports(isPublished) {
    try {
      const where = {};
      if (isPublished !== undefined) where.isPublished = isPublished;

      const reports = await prisma.marketReport.findMany({
        where,
        orderBy: { reportDate: 'desc' },
      });

      return reports;
    } catch (error) {
      logger.error('Get reports error:', error);
      throw error;
    }
  }

  async getReportById(id) {
    try {
      const report = await prisma.marketReport.findUnique({
        where: { id },
      });

      if (!report) {
        throw new Error('Report not found');
      }

      return report;
    } catch (error) {
      logger.error('Get report by id error:', error);
      throw error;
    }
  }

  async createReport(data) {
    try {
      const report = await prisma.marketReport.create({
        data: {
          title: data.title,
          summary: data.summary,
          content: data.content,
          reportDate: data.reportDate,
          author: data.author,
          tags: data.tags || [],
        },
      });

      logger.info(`Report created: ${report.id}`);
      return report;
    } catch (error) {
      logger.error('Create report error:', error);
      throw error;
    }
  }

  async updateReport(id, data) {
    try {
      const report = await prisma.marketReport.update({
        where: { id },
        data,
      });

      logger.info(`Report updated: ${report.id}`);
      return report;
    } catch (error) {
      logger.error('Update report error:', error);
      throw error;
    }
  }

  async deleteReport(id) {
    try {
      await prisma.marketReport.delete({
        where: { id },
      });

      logger.info(`Report deleted: ${id}`);
      return { message: 'Report deleted successfully' };
    } catch (error) {
      logger.error('Delete report error:', error);
      throw error;
    }
  }

  async publishReport(id) {
    try {
      const report = await prisma.marketReport.update({
        where: { id },
        data: { isPublished: true },
      });

      logger.info(`Report published: ${report.id}`);
      return report;
    } catch (error) {
      logger.error('Publish report error:', error);
      throw error;
    }
  }

  async generateWeeklyReport() {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);

      // Get market data for the week
      const [electricityPrices, gasPrices, carbonPrices] = await Promise.all([
        prisma.energyPrice.findMany({
          where: { timestamp: { gte: startDate, lte: endDate } },
          orderBy: { timestamp: 'asc' },
        }),
        prisma.gasPrice.findMany({
          where: { timestamp: { gte: startDate, lte: endDate } },
          orderBy: { timestamp: 'asc' },
        }),
        prisma.carbonPrice.findMany({
          where: { timestamp: { gte: startDate, lte: endDate } },
          orderBy: { timestamp: 'asc' },
        }),
      ]);

      // Calculate statistics
      const electricityStats = this.calculateStatistics(electricityPrices.map((p) => p.price));
      const gasStats = this.calculateStatistics(gasPrices.map((p) => p.price));
      const carbonStats = this.calculateStatistics(carbonPrices.map((p) => p.price));

      // Generate report content
      const content = this.generateReportContent(electricityStats, gasStats, carbonStats);

      const report = await prisma.marketReport.create({
        data: {
          title: `Weekly Market Report - ${endDate.toISOString().split('T')[0]}`,
          summary: `Weekly market analysis covering ${startDate.toISOString().split('T')[0]} to ${endDate.toISOString().split('T')[0]}`,
          content,
          reportDate: endDate,
          author: 'System',
          tags: ['weekly', 'market-analysis', 'automated'],
          isPublished: false,
        },
      });

      logger.info(`Weekly report generated: ${report.id}`);
      return report;
    } catch (error) {
      logger.error('Generate weekly report error:', error);
      throw error;
    }
  }

  calculateStatistics(values) {
    if (values.length === 0) {
      return { min: 0, max: 0, avg: 0, change: 0 };
    }

    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const change = ((values[values.length - 1] - values[0]) / values[0]) * 100;

    return { min, max, avg, change };
  }

  generateReportContent(electricityStats, gasStats, carbonStats) {
    return `
# Weekly Market Analysis

## Electricity Prices
- Average: €${electricityStats.avg.toFixed(2)}/MWh
- Range: €${electricityStats.min.toFixed(2)} - €${electricityStats.max.toFixed(2)}/MWh
- Weekly Change: ${electricityStats.change.toFixed(2)}%

## Gas Prices
- Average: €${gasStats.avg.toFixed(2)}/MWh
- Range: €${gasStats.min.toFixed(2)} - €${gasStats.max.toFixed(2)}/MWh
- Weekly Change: ${gasStats.change.toFixed(2)}%

## Carbon Prices
- Average: €${carbonStats.avg.toFixed(2)}/ton
- Range: €${carbonStats.min.toFixed(2)} - €${carbonStats.max.toFixed(2)}/ton
- Weekly Change: ${carbonStats.change.toFixed(2)}%

## Key Insights
This report provides a comprehensive analysis of energy market trends over the past week. Data shows ${electricityStats.change > 0 ? 'an upward' : 'a downward'} trend in electricity prices, while gas prices have ${gasStats.change > 0 ? 'increased' : 'decreased'}.
    `.trim();
  }
}

export const reportService = new ReportService();

import prisma from '../config/database.js';
import { publishToExchange } from '../config/rabbitmq.js';
import { logger } from '../utils/logger.js';

export class AlertService {
  async getAlerts(status, type) {
    try {
      const where = {};
      if (status) where.status = status;
      if (type) where.type = type;

      const alerts = await prisma.marketAlert.findMany({
        where,
        orderBy: { triggeredAt: 'desc' },
        include: {
          notifications: true,
        },
      });

      return alerts;
    } catch (error) {
      logger.error('Get alerts error:', error);
      throw error;
    }
  }

  async getAlertById(id) {
    try {
      const alert = await prisma.marketAlert.findUnique({
        where: { id },
        include: {
          notifications: true,
        },
      });

      if (!alert) {
        throw new Error('Alert not found');
      }

      return alert;
    } catch (error) {
      logger.error('Get alert by id error:', error);
      throw error;
    }
  }

  async createAlert(data) {
    try {
      const alert = await prisma.marketAlert.create({
        data: {
          type: data.type,
          severity: data.severity,
          title: data.title,
          description: data.description,
          region: data.region,
          threshold: data.threshold,
          metadata: {
            notificationChannels: data.notificationChannels,
          },
        },
      });

      // Publish alert event
      await publishToExchange('alerts', 'alert.created', {
        alertId: alert.id,
        type: alert.type,
        severity: alert.severity,
      });

      logger.info(`Alert created: ${alert.id}`);
      return alert;
    } catch (error) {
      logger.error('Create alert error:', error);
      throw error;
    }
  }

  async updateAlert(id, data) {
    try {
      const alert = await prisma.marketAlert.update({
        where: { id },
        data,
      });

      // Publish alert event
      await publishToExchange('alerts', 'alert.updated', {
        alertId: alert.id,
        updates: data,
      });

      logger.info(`Alert updated: ${alert.id}`);
      return alert;
    } catch (error) {
      logger.error('Update alert error:', error);
      throw error;
    }
  }

  async deleteAlert(id) {
    try {
      await prisma.marketAlert.delete({
        where: { id },
      });

      // Publish alert event
      await publishToExchange('alerts', 'alert.deleted', {
        alertId: id,
      });

      logger.info(`Alert deleted: ${id}`);
      return { message: 'Alert deleted successfully' };
    } catch (error) {
      logger.error('Delete alert error:', error);
      throw error;
    }
  }

  async resolveAlert(id) {
    try {
      const alert = await prisma.marketAlert.update({
        where: { id },
        data: {
          status: 'RESOLVED',
          resolvedAt: new Date(),
        },
      });

      // Publish alert event
      await publishToExchange('alerts', 'alert.resolved', {
        alertId: alert.id,
      });

      logger.info(`Alert resolved: ${alert.id}`);
      return alert;
    } catch (error) {
      logger.error('Resolve alert error:', error);
      throw error;
    }
  }

  async dismissAlert(id) {
    try {
      const alert = await prisma.marketAlert.update({
        where: { id },
        data: {
          status: 'DISMISSED',
        },
      });

      // Publish alert event
      await publishToExchange('alerts', 'alert.dismissed', {
        alertId: alert.id,
      });

      logger.info(`Alert dismissed: ${alert.id}`);
      return alert;
    } catch (error) {
      logger.error('Dismiss alert error:', error);
      throw error;
    }
  }

  async checkAlertRules() {
    try {
      // Check price thresholds
      await this.checkPriceThresholds();
      
      // Check demand spikes
      await this.checkDemandSpikes();
      
      // Check weather anomalies
      await this.checkWeatherAnomalies();
      
      logger.info('Alert rules checked');
    } catch (error) {
      logger.error('Check alert rules error:', error);
      throw error;
    }
  }

  async checkPriceThresholds() {
    const latestElectricity = await prisma.energyPrice.findFirst({
      orderBy: { timestamp: 'desc' },
    });

    if (latestElectricity && latestElectricity.price > 150) {
      await this.createAlert({
        type: 'PRICE_THRESHOLD',
        severity: 'high',
        title: 'Electricity Price Threshold Exceeded',
        description: `Electricity price ${latestElectricity.price} exceeds threshold of 150`,
        region: latestElectricity.region,
        threshold: 150,
        notificationChannels: ['EMAIL', 'SLACK'],
      });
    }
  }

  async checkDemandSpikes() {
    const latestDemand = await prisma.demandForecast.findFirst({
      orderBy: { forecastDate: 'desc' },
    });

    if (latestDemand && latestDemand.demand > 50000) {
      await this.createAlert({
        type: 'DEMAND_SPIKE',
        severity: 'medium',
        title: 'Demand Spike Detected',
        description: `Demand forecast ${latestDemand.demand} indicates spike`,
        region: latestDemand.region,
        notificationChannels: ['EMAIL'],
      });
    }
  }

  async checkWeatherAnomalies() {
    const latestWeather = await prisma.weatherData.findFirst({
      orderBy: { timestamp: 'desc' },
    });

    if (latestWeather && latestWeather.temperature > 35) {
      await this.createAlert({
        type: 'WEATHER_ANOMALY',
        severity: 'medium',
        title: 'High Temperature Alert',
        description: `Temperature ${latestWeather.temperature}°C exceeds normal range`,
        region: latestWeather.region,
        notificationChannels: ['EMAIL', 'TELEGRAM'],
      });
    }
  }
}

export const alertService = new AlertService();

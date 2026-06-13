import { consumeQueue } from '../config/rabbitmq.js';
import { alertService } from '../services/alertService.js';
import { logger } from '../utils/logger.js';

export class AlertWorker {
  async start() {
    logger.info('Alert worker started');

    // Consume alert notifications
    await consumeQueue('alert_notifications', async (message) => {
      try {
        logger.info('Processing alert notification:', message);
        
        // Send notifications based on channels
        if (message.notificationChannels) {
          for (const channel of message.notificationChannels) {
            await this.sendNotification(channel, message);
          }
        }
      } catch (error) {
        logger.error('Error processing alert notification:', error);
      }
    });

    // Check alert rules every 5 minutes
    setInterval(async () => {
      await alertService.checkAlertRules();
    }, 300000); // 5 minutes
  }

  async sendNotification(channel, alertData) {
    try {
      switch (channel) {
        case 'EMAIL':
          await this.sendEmailNotification(alertData);
          break;
        case 'SLACK':
          await this.sendSlackNotification(alertData);
          break;
        case 'TELEGRAM':
          await this.sendTelegramNotification(alertData);
          break;
        default:
          logger.warn(`Unknown notification channel: ${channel}`);
      }
    } catch (error) {
      logger.error(`Error sending ${channel} notification:`, error);
    }
  }

  async sendEmailNotification(alertData) {
    // Placeholder for email notification
    // In production, use nodemailer with SMTP configuration
    logger.info(`Email notification sent for alert: ${alertData.alertId}`);
  }

  async sendSlackNotification(alertData) {
    // Placeholder for Slack notification
    // In production, use Slack webhook
    logger.info(`Slack notification sent for alert: ${alertData.alertId}`);
  }

  async sendTelegramNotification(alertData) {
    // Placeholder for Telegram notification
    // In production, use Telegram Bot API
    logger.info(`Telegram notification sent for alert: ${alertData.alertId}`);
  }
}

export const alertWorker = new AlertWorker();

import { consumeQueue } from '../config/rabbitmq.js';
import { forecastService } from '../services/forecastService.js';
import { logger } from '../utils/logger.js';

export class ForecastWorker {
  async start() {
    logger.info('Forecast worker started');

    // Consume forecast generation requests
    await consumeQueue('forecast_generation', async (message) => {
      try {
        logger.info('Processing forecast generation:', message);
        
        const { type, region } = message;
        await forecastService.generateForecast(type, region);
      } catch (error) {
        logger.error('Error processing forecast generation:', error);
      }
    });

    // Generate forecasts every 6 hours
    setInterval(async () => {
      const regions = ['DE-LU', 'FR', 'NL', 'BE'];
      const types = ['electricity', 'gas', 'demand', 'supply'];
      
      for (const type of types) {
        for (const region of regions) {
          await forecastService.generateForecast(type, region);
        }
      }
      
      logger.info('Scheduled forecasts generated');
    }, 21600000); // 6 hours
  }
}

export const forecastWorker = new ForecastWorker();

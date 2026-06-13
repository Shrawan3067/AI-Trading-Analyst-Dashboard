import { marketDataWorker } from './marketDataWorker';
import { alertWorker } from './alertWorker';
import { forecastWorker } from './forecastWorker';
import { logger } from '../utils/logger';

export async function startWorkers() {
  try {
    logger.info('Starting workers...');
    
    await marketDataWorker.start();
    await alertWorker.start();
    await forecastWorker.start();
    
    logger.info('All workers started successfully');
  } catch (error) {
    logger.error('Error starting workers:', error);
    throw error;
  }
}

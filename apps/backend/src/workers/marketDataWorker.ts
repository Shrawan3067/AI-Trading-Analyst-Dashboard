import axios from 'axios';
import prisma from '../config/database';
import { publishToExchange } from '../config/rabbitmq';
import { logger } from '../utils/logger';

export class MarketDataWorker {
  async fetchElectricityPrices() {
    try {
      // Simulate fetching from EPEX Spot or similar API
      const regions = ['DE-LU', 'FR', 'NL', 'BE', 'AT', 'CH'];
      
      for (const region of regions) {
        const price = this.generateSimulatedPrice(50, 150);
        
        const energyPrice = await prisma.energyPrice.create({
          data: {
            region,
            price,
            currency: 'EUR',
            unit: 'MWh',
            timestamp: new Date(),
            source: 'EPEX_SPOT',
          },
        });

        // Publish to RabbitMQ
        await publishToExchange('market_data', 'price.electricity', {
          region,
          price,
          timestamp: energyPrice.timestamp,
        });

        logger.info(`Electricity price fetched for ${region}: ${price}`);
      }
    } catch (error) {
      logger.error('Fetch electricity prices error:', error);
    }
  }

  async fetchGasPrices() {
    try {
      const regions = ['TTF', 'NBP', 'ZEE'];
      
      for (const region of regions) {
        const price = this.generateSimulatedPrice(30, 80);
        
        const gasPrice = await prisma.gasPrice.create({
          data: {
            region,
            price,
            currency: 'EUR',
            unit: 'MWh',
            timestamp: new Date(),
            source: 'ICE',
          },
        });

        await publishToExchange('market_data', 'price.gas', {
          region,
          price,
          timestamp: gasPrice.timestamp,
        });

        logger.info(`Gas price fetched for ${region}: ${price}`);
      }
    } catch (error) {
      logger.error('Fetch gas prices error:', error);
    }
  }

  async fetchCarbonPrices() {
    try {
      const regions = ['EU_ETS'];
      
      for (const region of regions) {
        const price = this.generateSimulatedPrice(60, 100);
        
        const carbonPrice = await prisma.carbonPrice.create({
          data: {
            region,
            price,
            currency: 'EUR',
            unit: 'ton',
            timestamp: new Date(),
            source: 'EEX',
          },
        });

        await publishToExchange('market_data', 'price.carbon', {
          region,
          price,
          timestamp: carbonPrice.timestamp,
        });

        logger.info(`Carbon price fetched for ${region}: ${price}`);
      }
    } catch (error) {
      logger.error('Fetch carbon prices error:', error);
    }
  }

  async fetchWeatherData() {
    try {
      const regions = ['Berlin', 'Paris', 'Amsterdam', 'Brussels', 'Vienna'];
      
      for (const region of regions) {
        const temperature = this.generateSimulatedPrice(5, 35);
        const humidity = this.generateSimulatedPrice(40, 90);
        const windSpeed = this.generateSimulatedPrice(0, 25);
        const precipitation = this.generateSimulatedPrice(0, 10);
        
        const weatherData = await prisma.weatherData.create({
          data: {
            region,
            temperature,
            humidity,
            windSpeed,
            precipitation,
            timestamp: new Date(),
            source: 'OpenWeatherMap',
          },
        });

        await publishToExchange('market_data', 'weather.updated', {
          region,
          temperature,
          humidity,
          timestamp: weatherData.timestamp,
        });

        logger.info(`Weather data fetched for ${region}`);
      }
    } catch (error) {
      logger.error('Fetch weather data error:', error);
    }
  }

  private generateSimulatedPrice(min: number, max: number): number {
    return Math.random() * (max - min) + min;
  }

  async start() {
    logger.info('Market data worker started');
    
    // Fetch data every hour
    setInterval(() => {
      this.fetchElectricityPrices();
      this.fetchGasPrices();
      this.fetchCarbonPrices();
      this.fetchWeatherData();
    }, 3600000); // 1 hour

    // Initial fetch
    await this.fetchElectricityPrices();
    await this.fetchGasPrices();
    await this.fetchCarbonPrices();
    await this.fetchWeatherData();
  }
}

export const marketDataWorker = new MarketDataWorker();

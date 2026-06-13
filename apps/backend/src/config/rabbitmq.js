import amqp from 'amqplib';
import { logger } from '../utils/logger.js';

let connection = null;
let channel = null;

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://admin:admin123@localhost:5672';

export async function connectRabbitMQ() {
  if (channel) {
    return channel;
  }

  try {
    connection = await amqp.connect(RABBITMQ_URL);
    if (!connection) {
      throw new Error('Failed to establish RabbitMQ connection');
    }
    channel = await connection.createChannel();

    // Declare exchanges
    await channel.assertExchange('market_data', 'topic', { durable: true });
    await channel.assertExchange('alerts', 'topic', { durable: true });
    await channel.assertExchange('analytics', 'topic', { durable: true });

    // Declare queues
    await channel.assertQueue('price_updates', { durable: true });
    await channel.assertQueue('demand_updates', { durable: true });
    await channel.assertQueue('supply_updates', { durable: true });
    await channel.assertQueue('alert_notifications', { durable: true });
    await channel.assertQueue('forecast_generation', { durable: true });

    // Bind queues to exchanges
    await channel.bindQueue('price_updates', 'market_data', 'price.*');
    await channel.bindQueue('demand_updates', 'market_data', 'demand.*');
    await channel.bindQueue('supply_updates', 'market_data', 'supply.*');
    await channel.bindQueue('alert_notifications', 'alerts', 'alert.*');
    await channel.bindQueue('forecast_generation', 'analytics', 'forecast.*');

    logger.info('RabbitMQ connected and exchanges/queues configured');
    return channel;
  } catch (error) {
    logger.error('Failed to connect to RabbitMQ:', error);
    throw error;
  }
}

export function getChannel() {
  if (!channel) {
    throw new Error('RabbitMQ channel not initialized. Call connectRabbitMQ() first.');
  }
  return channel;
}

export async function publishToExchange(exchange, routingKey, message) {
  const ch = getChannel();
  ch.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)), { persistent: true });
  logger.debug(`Published message to ${exchange} with routing key ${routingKey}`);
}

export async function sendToQueue(queue, message) {
  const ch = getChannel();
  ch.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
  logger.debug(`Sent message to queue ${queue}`);
}

export async function consumeQueue(queue, callback) {
  const ch = getChannel();
  await ch.consume(queue, async (msg) => {
    if (msg) {
      try {
        const content = JSON.parse(msg.content.toString());
        await callback(content);
        ch.ack(msg);
      } catch (error) {
        logger.error(`Error processing message from queue ${queue}:`, error);
        ch.nack(msg, false, true);
      }
    }
  });
  logger.info(`Started consuming from queue ${queue}`);
}

export async function disconnectRabbitMQ() {
  if (channel) {
    await channel.close();
    channel = null;
  }
  if (connection) {
    await connection.close();
    connection = null;
  }
  logger.info('RabbitMQ disconnected');
}

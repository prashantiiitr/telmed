// server/src/services/queue.service.js
import IORedis from 'ioredis';
import { Queue } from 'bullmq';
import { config } from '../config/index.js';

// Read Redis URL from env/config
const redisUrl = process.env.UPSTASH_REDIS_URL || config.upstashRedisUrl || config.redisUrl;

/**
 * Create a single shared ioredis connection configured for BullMQ.
 * IMPORTANT: maxRetriesPerRequest must be null for BullMQ to avoid the error.
 * enableReadyCheck:false helps for managed/Upstash redis.
 */
const connection = new IORedis(redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  // If you need to relax TLS in dev uncomment:
  // tls: { rejectUnauthorized: false }
});

// Export a named queue the rest of the app uses
export const vitalsQueue = new Queue('vitals', { connection });

// Export connection in case worker wants to reuse it
export { connection };

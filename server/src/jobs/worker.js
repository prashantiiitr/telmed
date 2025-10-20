// server/src/jobs/worker.js
import IORedis from 'ioredis';
import mongoose from 'mongoose';
import { Worker } from 'bullmq';
import { config } from '../config/index.js';
import { info, error as logError } from '../config/logger.js';
import { evaluateVitalsJob } from './alert-evaluator.js';

const QUEUE_NAME = 'vitals';

/**
 * Create a Redis connection suitable for BullMQ.
 */
function createRedisConnection() {
  const redisUrl = process.env.UPSTASH_REDIS_URL || config.upstashRedisUrl || config.redisUrl;

  const opts = {
    // required by BullMQ
    maxRetriesPerRequest: null,
    // helpful for Upstash / managed redis
    enableReadyCheck: false,
    // backoff strategy for initial reconnect attempts (ms)
    retryStrategy(times) {
      // times: 1 -> 50ms, grows up to ~2s
      return Math.min(50 * times, 2000);
    },
    // If using TLS (rediss://) ioredis will set TLS automatically.
    // For local dev with self-signed certs you can relax verification:
    tls: { rejectUnauthorized: false }
  };

  const conn = new IORedis(redisUrl, opts);

  // Install keep-alive ping every 25s to avoid idle server closing the socket.
  // Upstash and similar providers sometimes close idle sockets; a periodic ping prevents that.
  const pingIntervalMs = 25_000;
  const pingHandle = setInterval(async () => {
    try {
      // guard in case connection already closed
      if (conn.status === 'ready') await conn.ping();
    } catch (e) {
      // log and let connection handlers deal with reconnect
      console.warn('[worker][redis] ping failed:', e && e.message ? e.message : e);
    }
  }, pingIntervalMs);

  // Clean up the ping handle when connection closes
  conn.on('end', () => {
    clearInterval(pingHandle);
    console.warn('[worker][redis] connection end event');
  });
  conn.on('close', () => {
    clearInterval(pingHandle);
    console.warn('[worker][redis] connection close event');
  });

  // Log errors and if we get fatal socket errors, exit so nodemon restarts the worker and re-connects cleanly.
  conn.on('error', (err) => {
    console.error('[worker][redis] connection error:', err && err.message ? err.message : err);
    // For transient errors we let ioredis handle reconnects.
    // But for repeated ECONNRESET-like issues it's safer to restart the worker process so it re-initializes everything.
    if (err && (err.code === 'ECONNRESET' || err.message?.includes('read ECONNRESET') || err.message?.includes('socket closed'))) {
      console.error('[worker][redis] fatal socket error detected (ECONNRESET). Exiting process to force restart.');
      // give logs a moment to flush then exit
      setTimeout(()=>process.exit(1), 200);
    }
  });

  return conn;
}

/**
 * Create Mongoose connection and wait until ready before starting the worker.
 */
async function connectMongo() {
  const mongoUri = process.env.MONGO_URI || config.mongoUri || 'mongodb://localhost:27017/telemed';
  info('[worker] connecting to mongo', mongoUri);
  // Use recommended options
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    // bufferCommands true by default; keep it but ensure low serverSelectionTimeoutMS
    serverSelectionTimeoutMS: 10000,
  });
  info('[worker] mongoose connected');
}

/**
 * Start the worker that processes vitals evaluation jobs.
 */
async function startWorker() {
  try {
    // 1) Ensure Mongo is connected before creating the Worker
    await connectMongo();
  } catch (err) {
    logError('[worker] Failed to connect to MongoDB', err && err.message ? err.message : err);
    process.exit(1);
  }

  // 2) Create Redis connection and worker
  const connection = createRedisConnection();

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      try {
        info(`Processing job ${job.id} name=${job.name}`);
        if (job.name === 'evaluate-vitals' || job.name === 'evaluateVitals' || !job.name) {
          await evaluateVitalsJob(job.data);
        } else {
          info('Unknown job name, skipping:', job.name);
        }
      } catch (err) {
        logError('Job processing error', err);
        throw err;
      }
    },
    {
      connection,
      concurrency: 5
    }
  );

  worker.on('completed', (job) => {
    info(`Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    logError(`Job ${job.id} failed: ${err?.message || err}`);
  });

  worker.on('error', (err) => {
    logError('Worker error', err);
  });

  const shutdown = async () => {
    info('Shutting down worker...');
    try {
      await worker.close();
      info('Worker closed');
      try {
        await connection.quit();
        info('Redis connection closed');
      } catch (errConn) {
        try { connection.disconnect(); } catch (e) { /* ignore */ }
        logError('Error closing Redis connection', errConn);
      }
      // close mongoose
      try {
        await mongoose.disconnect();
        info('Mongoose disconnected');
      } catch (errM) {
        logError('Error disconnecting mongoose', errM);
      }
      process.exit(0);
    } catch (err) {
      logError('Error closing worker', err);
      process.exit(1);
    }
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  info('Vitals worker started');
}

if (process.env.NODE_ENV !== 'test') {
  startWorker();
}

export { startWorker };

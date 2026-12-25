import { Worker, Queue } from 'bullmq';
import IORedis from 'ioredis';
import pino from 'pino';
import dotenv from 'dotenv';
import { resolve } from 'node:path';

dotenv.config({ path: resolve(process.cwd(), '../../.env') });

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
const redisUrl = process.env.REDIS_URL;
if (!redisUrl) throw new Error('REDIS_URL is required; worker will not start without durable job infrastructure.');
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null, enableReadyCheck: true });
const queues = ['billing-ingestion', 'cloud-sync', 'resource-discovery', 'cost-aggregation', 'anomaly-detection', 'forecast-generation', 'recommendation-generation', 'notifications', 'report-generation'];

for (const name of queues) {
  new Worker(name, async job => {
    logger.info({ queue: name, jobId: job.id, name: job.name }, 'Processing job');
    throw new Error(`No processor registered for ${name}/${job.name}; job is retained for retry and operational inspection.`);
  }, { connection, concurrency: Number(process.env.WORKER_CONCURRENCY || 3) })
    .on('failed', (job, error) => logger.error({ queue: name, jobId: job?.id, error: error.message }, 'Job failed'));
  void new Queue(name, { connection });
}

const shutdown = async () => { await connection.quit(); process.exit(0); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
logger.info({ queues }, 'Worker started');

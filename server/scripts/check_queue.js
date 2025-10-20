// server/scripts/check_queue.js
import 'dotenv/config';
import { vitalsQueue } from '../src/services/queue.service.js';

async function main() {
  try {
    console.log('Fetching vitalsQueue job counts...');
    const counts = {
      waiting: await vitalsQueue.getWaitingCount(),
      active: await vitalsQueue.getActiveCount(),
      completed: await vitalsQueue.getCompletedCount(),
      failed: await vitalsQueue.getFailedCount(),
      delayed: await vitalsQueue.getDelayedCount(),
    };
    console.log('Job counts:', counts);

    if (counts.waiting > 0) {
      const jobs = await vitalsQueue.getWaiting(0, 5);
      console.log('Waiting jobs:', jobs.map(j => ({ id: j.id, data: j.data })));
    }

    if (counts.failed > 0) {
      const jobs = await vitalsQueue.getFailed(0, 5);
      console.log('Failed jobs:', jobs.map(j => ({
        id: j.id,
        reason: j.failedReason,
        data: j.data
      })));
    }

    process.exit(0);
  } catch (err) {
    console.error('Error checking queue:', err);
    process.exit(1);
  }
}

main();

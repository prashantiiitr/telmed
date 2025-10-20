import Vitals from '../models/Vitals.js';
import { info, error } from '../config/logger.js';

/**
 * Simple analytics processor example:
 * - compute daily averages for a patient metric
 * - store or log results (extend to persist)
 *
 * Call this from a scheduled job or as a queue consumer.
 */
export async function computeDailyAverages(patientId, metric, days = 7) {
  try {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const docs = await Vitals.find({ patientId, recordedAt: { $gte: since } }).lean();
    const vals = docs.map(d => d.vitals && d.vitals[metric]).filter(v => typeof v === 'number');
    if (vals.length === 0) return null;
    const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
    info(`Computed average ${metric} for patient ${patientId} over ${days} days: ${avg}`);
    return { patientId, metric, days, avg, samples: vals.length };
  } catch (err) {
    error('computeDailyAverages error', err);
    throw err;
  }
}

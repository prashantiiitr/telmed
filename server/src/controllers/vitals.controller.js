import Vitals from '../models/Vitals.js';
import User from '../models/User.js';
import { vitalsQueue } from '../services/queue.service.js';


/**
 * Submit vitals (single)
 */
export async function submitVitals(req, res) {
  try {
    const user = req.user;
    if (!user || user.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });

    const { vitals, recordedAt } = req.body;
    if (!vitals || typeof vitals !== 'object') return res.status(400).json({ error: 'vitals required' });

    const doc = new Vitals({
      patientId: user._id,
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
      vitals,
      source: 'web'
    });
    await doc.save();

    // enqueue job for evaluation
    try {
      await vitalsQueue.add('evaluate-vitals', { vitalsId: doc._id.toString(), patientId: user._id.toString() });
    } catch (err) {
      console.error('Failed to enqueue vitals job', err);
    }

    return res.json({ ok: true, vitals: doc });
  } catch (err) {
    console.error('submitVitals error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

/**
 * Get vitals history for a patient (patient or doctor)
 */
export async function getVitalsForPatient(req, res) {
  try {
    const user = req.user;
    const { patientId, from, to, limit = 100 } = req.query;

    // permission: patient can view own; doctor can view assigned patients (or any if admin)
    let targetPatientId = patientId || (user.role === 'patient' ? user._id.toString() : null);
    if (!targetPatientId) return res.status(400).json({ error: 'patientId required' });

    // if doctor, optionally check assignment (skip strict check for MVP)
    if (user.role === 'doctor') {
      // allowed
    } else if (user.role === 'patient' && targetPatientId !== user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const q = { patientId: targetPatientId };
    if (from || to) q.recordedAt = {};
    if (from) q.recordedAt.$gte = new Date(from);
    if (to) q.recordedAt.$lte = new Date(to);

    const docs = await Vitals.find(q).sort({ recordedAt: -1 }).limit(Number(limit)).lean();
    return res.json({ ok: true, vitals: docs });
  } catch (err) {
    console.error('getVitalsForPatient error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}


import mongoose from 'mongoose';
import Vitals from '../models/Vitals.js';

const DEBUG_PREFIX = '[alert-evaluator]';


 
const RULES = [
  { metric: 'heartRate', label: 'Heart Rate', threshold: 120, cmp: (v,t) => v > t },
  { metric: 'systolic', label: 'Systolic BP', threshold: 160, cmp: (v,t) => v > t },
  { metric: 'bloodSugar', label: 'Blood Sugar', threshold: 200, cmp: (v,t) => v > t },
  { metric: 'temperature', label: 'Temperature', threshold: 38.5, cmp: (v,t) => v > t }
];


async function createAlertRecord(payload) {
 
  try {
    const mod = await import('../models/Alert.js').catch(()=>null);
    const Alert = mod && mod.default ? mod.default : (mod && mod.Alert ? mod.Alert : null);

    if (Alert) {
      const created = await Alert.create(payload);
      return created;
    }
  } catch (e) {
    console.warn(`${DEBUG_PREFIX} could not use Alert model:`, e && e.message ? e.message : e);
  }

  try {
    const db = mongoose.connection.db;
    const col = db.collection('alerts');
    const res = await col.insertOne(payload);
    return { _id: res.insertedId, ...payload };
  } catch (e) {
    console.error(`${DEBUG_PREFIX} fallback insert failed:`, e && e.message ? e.message : e);
    throw e;
  }
}


 
async function findDoctorForPatient(patientId) {
  try {
    const mod = await import('../models/Appointment.js').catch(()=>null);
    const Appointment = mod && mod.default ? mod.default : (mod && mod.Appointment ? mod.Appointment : null);
    if (!Appointment) return null;

    const appt = await Appointment.findOne({ patientId, status: { $in: ['booked','confirmed'] } }).sort({ createdAt: -1 }).lean();
    if (appt && appt.doctorId) return appt.doctorId.toString();
    return null;
  } catch (e) {
    console.warn(`${DEBUG_PREFIX} findDoctorForPatient error:`, e && e.message ? e.message : e);
    return null;
  }
}

export async function evaluateVitalsJob(jobData) {
  if (!jobData || !jobData.vitalsId) {
    throw new Error('Invalid job data: vitalsId required');
  }

  const vitalsId = jobData.vitalsId.toString();
  let patientId = jobData.patientId ? jobData.patientId.toString() : null;

  console.info(`${DEBUG_PREFIX} starting evaluation for vitalsId=${vitalsId} patientId=${patientId || '<none>'}`);


  const vitalsDoc = await Vitals.findById(vitalsId).lean();
  if (!vitalsDoc) {
    throw new Error(`Vitals not found: ${vitalsId}`);
  }

  if (!patientId && vitalsDoc.patientId) {
    patientId = vitalsDoc.patientId.toString();
    console.info(`${DEBUG_PREFIX} derived patientId=${patientId} from vitals doc`);
  }

  if (!patientId) {
    throw new Error('Invalid job data: vitalsId and patientId required');
  }

  const vit = vitalsDoc.vitals || {};
  const triggered = [];

 
  for (const rule of RULES) {
    const value = vit[rule.metric];
    if (typeof value === 'number' && rule.cmp(value, rule.threshold)) {
      triggered.push({
        metric: rule.metric,
        label: rule.label,
        threshold: rule.threshold,
        value
      });
    }
  }

  if (triggered.length === 0) {
    console.info(`${DEBUG_PREFIX} no rules triggered for vitalsId=${vitalsId}`);
    return { ok: true, triggered: 0 };
  }

 
  const doctorId = await findDoctorForPatient(patientId);


  const createdAlerts = [];
  for (const t of triggered) {
    const payload = {
      patientId,
      vitalsId,
      doctorId: doctorId || null,
      metric: t.metric,
      metricLabel: t.label,
      value: t.value,
      threshold: t.threshold,
      createdAt: new Date(),
      acknowledged: false,
      source: 'vitals-worker'
    };

    try {
      const created = await createAlertRecord(payload);
      createdAlerts.push(created);
      console.info(`${DEBUG_PREFIX} Alert created for patient ${patientId} metric=${t.metric} value=${t.value} id=${created._id}`);
    } catch (e) {
      console.error(`${DEBUG_PREFIX} Failed to create alert record for ${vitalsId} metric=${t.metric}:`, e && e.message ? e.message : e);
    }
  }

  return { ok: true, created: createdAlerts.length, createdAlerts };
}

export default evaluateVitalsJob;

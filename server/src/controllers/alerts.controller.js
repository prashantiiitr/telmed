// server/src/controllers/alerts.controller.js
import mongoose from 'mongoose';

let AlertEventModel = null;
try {
  AlertEventModel = (await import('../models/AlertEvent.js')).default;
} catch (e) {
  AlertEventModel = null;
}


function buildDoctorIdQuery(doctorIdStr) {
  const or = [{ doctorId: doctorIdStr }];
  if (mongoose.Types.ObjectId.isValid(doctorIdStr)) {
    // must use `new` with the ObjectId class
    or.push({ doctorId: new mongoose.Types.ObjectId(doctorIdStr) });
  }
  return { $or: or };
}


function normalizeDocs(docs) {
  return docs.map(d => {
    const out = { ...d };
    if (out._id && out._id.toHexString) out._id = out._id.toHexString();
    if (out.doctorId && out.doctorId.toHexString) out.doctorId = out.doctorId.toHexString();
    if (out.patientId && out.patientId.toHexString) out.patientId = out.patientId.toHexString();
    if (out.vitalsId && out.vitalsId.toHexString) out.vitalsId = out.vitalsId.toHexString();
    return out;
  });
}


export async function listAlertsForUser(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(200, Number(req.query.limit || 200));
    const skip = (page - 1) * limit;

    const doctorIdStr = user._id?.toString();
    const patientIdStr = user._id?.toString();

    const db = mongoose.connection.db;
    const rawAlertsCol = db.collection('alerts');

    const results = [];
    let total = 0;

    if (AlertEventModel && user.role === 'doctor') {
      const query = buildDoctorIdQuery(doctorIdStr);
      if (req.query.acknowledged !== undefined) {
        const ack = req.query.acknowledged === 'true' || req.query.acknowledged === '1';
        query.acknowledged = ack;
      }
      const [alertsFromModel, totalModel] = await Promise.all([
        AlertEventModel.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        AlertEventModel.countDocuments(query)
      ]);
      if (alertsFromModel && alertsFromModel.length) results.push(...alertsFromModel);
      total += (totalModel || 0);
    } else if (AlertEventModel && user.role === 'patient') {
      // patient via model
      const q = { patientId: patientIdStr };
      if (req.query.acknowledged !== undefined) q.acknowledged = req.query.acknowledged === 'true' || req.query.acknowledged === '1';
      const [alertsFromModel, totalModel] = await Promise.all([
        AlertEventModel.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        AlertEventModel.countDocuments(q)
      ]);
      if (alertsFromModel && alertsFromModel.length) results.push(...alertsFromModel);
      total += (totalModel || 0);
    }

  
    if (user.role === 'doctor') {
      const q = buildDoctorIdQuery(doctorIdStr);
      if (req.query.acknowledged !== undefined) q.acknowledged = req.query.acknowledged === 'true' || req.query.acknowledged === '1';
      const cursor = rawAlertsCol.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit);
      const docs = await cursor.toArray();
      if (docs && docs.length) results.push(...normalizeDocs(docs));
      total += await rawAlertsCol.countDocuments(q);
    } else {
   
      const q = { patientId: patientIdStr };
      if (req.query.acknowledged !== undefined) q.acknowledged = req.query.acknowledged === 'true' || req.query.acknowledged === '1';
      const cursor = rawAlertsCol.find(q).sort({ createdAt: -1 }).skip(skip).limit(limit);
      const docs = await cursor.toArray();
      if (docs && docs.length) results.push(...normalizeDocs(docs));
      total += await rawAlertsCol.countDocuments(q);
    }

  
    const seen = new Set();
    const merged = [];
    for (const a of results) {
      const id = a._id?.toString ? a._id.toString() : String(a._id);
      if (!seen.has(id)) {
        seen.add(id);
        merged.push(a);
      }
    }

   
    merged.sort((x,y) => new Date(y.createdAt) - new Date(x.createdAt));
    const paged = merged.slice(0, limit);

    return res.json({ ok: true, alerts: paged, meta: { page, limit, total } });
  } catch (err) {
    console.error('listAlertsForUser error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

 
export async function acknowledgeAlert(req, res) {
  try {
    const user = req.user;
    if (!user || user.role !== 'doctor') return res.status(403).json({ error: 'Forbidden' });
    const { alertId } = req.body;
    if (!alertId) return res.status(400).json({ error: 'alertId required' });

    if (AlertEventModel) {
      const alert = await AlertEventModel.findById(alertId);
      if (!alert) return res.status(404).json({ error: 'Alert not found' });

      const doctorIdStr = user._id.toString();
      const matchesString = String(alert.doctorId) === doctorIdStr;
      const matchesObjectId = Boolean(alert.doctorId && alert.doctorId.equals && alert.doctorId.equals(doctorIdStr));

      if (!matchesString && !matchesObjectId) return res.status(403).json({ error: 'Forbidden' });

      alert.acknowledged = true;
      await alert.save();
      return res.json({ ok: true, alert });
    }

    const db = mongoose.connection.db;
    const col = db.collection('alerts');

    const raw = await col.findOne({ _id: mongoose.Types.ObjectId.isValid(alertId) ? new mongoose.Types.ObjectId(alertId) : alertId });
    if (!raw) return res.status(404).json({ error: 'Alert not found' });

    const doctorIdStr = user._id.toString();
    const docDoctorId = raw.doctorId && raw.doctorId.toHexString ? raw.doctorId.toHexString() : String(raw.doctorId);
    if (docDoctorId !== doctorIdStr) return res.status(403).json({ error: 'Forbidden' });

    await col.updateOne({ _id: raw._id }, { $set: { acknowledged: true } });
    const updated = await col.findOne({ _id: raw._id });
    const normalized = normalizeDocs([updated])[0];
    return res.json({ ok: true, alert: normalized });
  } catch (err) {
    console.error('acknowledgeAlert error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

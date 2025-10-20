import mongoose from 'mongoose';

const vitalsSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  recordedAt: { type: Date, default: Date.now, index: true },
  vitals: {
    temperature: { type: Number, default: null },   // °C
    heartRate: { type: Number, default: null },     // bpm
    systolic: { type: Number, default: null },      // mmHg
    diastolic: { type: Number, default: null },     // mmHg
    bloodSugar: { type: Number, default: null },    // mg/dL
    weight: { type: Number, default: null }         // kg
  },
  source: { type: String, enum: ['web', 'mobile', 'import'], default: 'web' },
  meta: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// compound index to speed up time-range queries for a patient
vitalsSchema.index({ patientId: 1, recordedAt: -1 });

const Vitals = mongoose.models.Vitals || mongoose.model('Vitals', vitalsSchema);
export default Vitals;

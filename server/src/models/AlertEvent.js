import mongoose from 'mongoose';

const alertEventSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  metric: { type: String, required: true },
  value: { type: Number },
  matchedRuleId: { type: mongoose.Schema.Types.ObjectId, ref: 'AlertRule', default: null },
  severity: { type: String },
  message: { type: String },
  sentEmail: { type: Boolean, default: false },
  sentRealtime: { type: Boolean, default: false },
  acknowledged: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

alertEventSchema.index({ patientId: 1, createdAt: -1 });

const AlertEvent = mongoose.models.AlertEvent || mongoose.model('AlertEvent', alertEventSchema);
export default AlertEvent;

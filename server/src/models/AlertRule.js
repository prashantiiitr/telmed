import mongoose from 'mongoose';

const alertRuleSchema = new mongoose.Schema({
  ownerType: { type: String, enum: ['global', 'patient', 'doctor'], default: 'global' },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  metric: { type: String, required: true },                // e.g. 'heartRate', 'systolic'
  comparator: { type: String, enum: ['>', '<', 'range', 'delta'], required: true },
  value: { type: Number, default: null },
  value2: { type: Number, default: null },                 // upper bound for 'range'
  durationMinutes: { type: Number, default: 0 },           // window for trend/delta checks
  severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'warning' },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Query by owner quickly
alertRuleSchema.index({ ownerType: 1, ownerId: 1 });

const AlertRule = mongoose.models.AlertRule || mongoose.model('AlertRule', alertRuleSchema);
export default AlertRule;

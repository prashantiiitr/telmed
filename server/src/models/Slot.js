import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema({
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  start: { type: Date, required: true },
  end: { type: Date, required: true },
  isBooked: { type: Boolean, default: false },
  meta: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// index for fast queries by doctor and time
slotSchema.index({ doctorId: 1, start: 1, end: 1 });

const Slot = mongoose.models.Slot || mongoose.model('Slot', slotSchema);
export default Slot;

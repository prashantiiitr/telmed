import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true, index: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['booked', 'cancelled', 'completed'], default: 'booked' },
  reason: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

appointmentSchema.index({ doctorId: 1, patientId: 1, createdAt: -1 });

const Appointment = mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
export default Appointment;

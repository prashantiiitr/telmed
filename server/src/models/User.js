import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  name: { type: String, trim: true },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
  isVerified: { type: Boolean, default: false },
  otpHash: { type: String },
  otpExpiresAt: { type: Date },
  assignedDoctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.index({ email: 1 });

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;

import Appointment from '../models/Appointment.js';
import Slot from '../models/Slot.js';

/**
 * Get current user's appointments (doctor or patient)
 */
export async function listMyAppointments(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const q = {};
    if (user.role === 'doctor') q.doctorId = user._id;
    else q.patientId = user._id;

    const appts = await Appointment.find(q).sort({ createdAt: -1 }).limit(200).lean();
    return res.json({ ok: true, appointments: appts });
  } catch (err) {
    console.error('listMyAppointments error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

/**
 * Cancel appointment (patient or doctor)
 */
export async function cancelAppointment(req, res) {
  try {
    const user = req.user;
    const { appointmentId } = req.body;
    if (!appointmentId) return res.status(400).json({ error: 'appointmentId required' });

    const appt = await Appointment.findById(appointmentId);
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });

    // permission: patient who booked or assigned doctor
    if (!((user.role === 'patient' && appt.patientId.toString() === user._id.toString()) ||
          (user.role === 'doctor' && appt.doctorId.toString() === user._id.toString()))) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    appt.status = 'cancelled';
    await appt.save();

    // free the slot
    await Slot.findByIdAndUpdate(appt.slotId, { isBooked: false });

    return res.json({ ok: true, appointment: appt });
  } catch (err) {
    console.error('cancelAppointment error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

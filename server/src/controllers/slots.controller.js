import Slot from '../models/Slot.js';
import Appointment from '../models/Appointment.js';

/**
 * Create slot (doctor only)
 */
export async function createSlot(req, res) {
  try {
    const user = req.user;
    if (!user || user.role !== 'doctor') return res.status(403).json({ error: 'Forbidden' });

    const { start, end } = req.body;
    if (!start || !end) return res.status(400).json({ error: 'Start and end required' });

    const slot = new Slot({ doctorId: user._id, start: new Date(start), end: new Date(end) });
    await slot.save();

    return res.json({ ok: true, slot });
  } catch (err) {
    console.error('createSlot error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

/**
 * List available slots (optionally doctorId)
 */
export async function listSlots(req, res) {
  try {
    const { doctorId, from, to } = req.query;
    const q = { isBooked: false };
    if (doctorId) q.doctorId = doctorId;
    if (from || to) q.start = {};
    if (from) q.start.$gte = new Date(from);
    if (to) q.start.$lte = new Date(to);

    const slots = await Slot.find(q).sort({ start: 1 }).limit(100).lean();
    return res.json({ ok: true, slots });
  } catch (err) {
    console.error('listSlots error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

/**
 * Book a slot (patient)
 */
export async function bookSlot(req, res) {
  try {
    const user = req.user;
    if (!user || user.role !== 'patient') return res.status(403).json({ error: 'Forbidden' });
    const { slotId } = req.body;
    if (!slotId) return res.status(400).json({ error: 'slotId required' });

    const slot = await Slot.findById(slotId);
    if (!slot) return res.status(404).json({ error: 'Slot not found' });
    if (slot.isBooked) return res.status(400).json({ error: 'Slot already booked' });

    slot.isBooked = true;
    await slot.save();

    const appt = new Appointment({
      slotId: slot._id,
      patientId: user._id,
      doctorId: slot.doctorId,
      status: 'booked'
    });
    await appt.save();

    return res.json({ ok: true, appointment: appt });
  } catch (err) {
    console.error('bookSlot error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

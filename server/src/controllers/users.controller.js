import User from '../models/User.js';

/**
 * Get current user's profile
 */
export async function getMe(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    // return sanitized user
    return res.json({
      ok: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
        assignedDoctorId: user.assignedDoctorId || null
      }
    });
  } catch (err) {
    console.error('getMe error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

/**
 * Update profile (name, assignedDoctorId for patients)
 */
export async function updateProfile(req, res) {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    const { name, assignedDoctorId } = req.body;
    if (typeof name === 'string') user.name = name.trim();
    if (assignedDoctorId && user.role === 'patient') user.assignedDoctorId = assignedDoctorId;

    await user.save();

    return res.json({ ok: true, user: {
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      assignedDoctorId: user.assignedDoctorId
    }});
  } catch (err) {
    console.error('updateProfile error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

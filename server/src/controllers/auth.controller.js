import User from '../models/User.js';
import { generateOTP, hashOtp, compareHash } from '../utils/helpers.js';
import { OTP_EXPIRY_MINUTES } from '../utils/constants.js';
import { sendOTPEmail } from '../services/email.service.js';
import { sign as signJwt } from '../services/jwt.service.js';
import { vitalsQueue } from '../services/queue.service.js';

/**
 * Request OTP: create user if not exists, store hashed OTP + expiry, send OTP email.
 */
export async function requestOtp(req, res) {
  try {
    const { email, name, role } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ email, name: name || '', role: role || 'patient' });
    }

    const otp = generateOTP();
    const otpHash = await hashOtp(otp);
    user.otpHash = otpHash;
    user.otpExpiresAt = new Date(Date.now() + Number(OTP_EXPIRY_MINUTES) * 60 * 1000);
    await user.save();

    // send OTP email (best-effort)
    try {
      await sendOTPEmail(user.email, otp);
    } catch (err) {
      console.error('OTP email send failed', err);
      // don't fail the whole request if email fails; still return ok
    }

    return res.json({ ok: true, message: 'OTP requested. If the email exists, an OTP was sent.' });
  } catch (err) {
    console.error('requestOtp error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

/**
 * Verify OTP: check hashed OTP, clear otp fields, mark verified, issue JWT.
 */
export async function verifyOtp(req, res) {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ error: 'Email and OTP required' });

    const user = await User.findOne({ email });
    if (!user || !user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    if (user.otpExpiresAt < new Date()) {
      user.otpHash = undefined;
      user.otpExpiresAt = undefined;
      await user.save();
      return res.status(400).json({ error: 'OTP expired' });
    }

    const ok = await compareHash(otp, user.otpHash);
    if (!ok) return res.status(400).json({ error: 'Invalid OTP' });

    // success
    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();

    const token = signJwt({ id: user._id, email: user.email, role: user.role });

    return res.json({
      ok: true,
      token,
      user: { id: user._id, email: user.email, name: user.name, role: user.role }
    });
  } catch (err) {
    console.error('verifyOtp error', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

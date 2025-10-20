import bcrypt from 'bcryptjs';
import crypto from 'crypto';

/**
 * Generate a 6-digit numeric OTP as string
 */
export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Hash OTP (bcrypt)
 */
export async function hashOtp(otp) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
}

/**
 * Compare OTP plaintext to hash
 */
export async function compareHash(otp, hash) {
  return bcrypt.compare(otp, hash);
}

/**
 * Generate a random id token (useful for public ids)
 */
export function randomId(len = 12) {
  return crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len);
}

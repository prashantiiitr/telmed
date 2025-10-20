/**
 * Simple validators for request bodies - extend as needed
 */
export function isEmail(s) {
  if (!s || typeof s !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

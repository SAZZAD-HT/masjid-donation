// lib/password.js
// Password hashing with Node's built-in scrypt. CommonJS so scripts/seed.js can use it too.
const { randomBytes, scryptSync, timingSafeEqual } = require('crypto');

const PREFIX = 'scrypt';

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${PREFIX}$${salt}$${scryptSync(password, salt, 64).toString('hex')}`;
}

function isHashed(stored) {
  return typeof stored === 'string' && /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/.test(stored);
}

function verifyPassword(password, stored) {
  if (typeof password !== 'string' || typeof stored !== 'string') return false;
  if (isHashed(stored)) {
    const [, salt, hash] = stored.split('$');
    return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
  }
  // Older accounts were stored as plain text; the caller re-hashes them after a successful login.
  const a = Buffer.from(password);
  const b = Buffer.from(stored);
  return a.length === b.length && timingSafeEqual(a, b);
}

module.exports = { hashPassword, isHashed, verifyPassword };

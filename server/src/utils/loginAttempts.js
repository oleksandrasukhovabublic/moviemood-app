import { config } from '../config/index.js';

// Захист від підбору пароля: рахуємо невдалі входи за парою «IP + email».
// Після кількох помилок поспіль вхід тимчасово блокується (429).
const attempts = new Map(); // ключ → { count, blockedUntil }

export const attemptKey = (ip, email) => `${ip}|${email}`;

export function isBlocked(key) {
  const entry = attempts.get(key);
  if (!entry?.blockedUntil) return false;
  if (entry.blockedUntil > Date.now()) return true;
  attempts.delete(key); // час блокування минув
  return false;
}

export function recordFailure(key) {
  const entry = attempts.get(key) ?? { count: 0, blockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= config.maxFailedLogins) {
    entry.blockedUntil = Date.now() + config.loginBlockMs;
  }
  attempts.set(key, entry);
}

export const resetAttempts = (key) => attempts.delete(key);

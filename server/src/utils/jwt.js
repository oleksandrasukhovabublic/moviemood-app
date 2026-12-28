import crypto from 'node:crypto';
import { config } from '../config/index.js';

// Мінімальна реалізація JWT (HS256) на вбудованому модулі crypto.
// Токен = заголовок.дані.підпис, кожна частина закодована в base64url.
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const sign = (data) =>
  crypto.createHmac('sha256', config.jwtSecret).update(data).digest('base64url');

export function signToken(userId) {
  const now = Math.floor(Date.now() / 1000);
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({
    sub: userId, // чий це токен
    jti: crypto.randomUUID(), // унікальний id токена (щоб відкликати його при виході)
    iat: now,
    exp: now + config.jwtExpiresIn, // коли токен перестане діяти
  });
  return `${header}.${payload}.${sign(`${header}.${payload}`)}`;
}

// Повертає дані токена або null, якщо підпис підроблений, токен прострочений чи пошкоджений
export function verifyToken(token) {
  const parts = String(token).split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expected = Buffer.from(sign(`${header}.${payload}`));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.exp > Math.floor(Date.now() / 1000) ? data : null;
  } catch {
    return null;
  }
}

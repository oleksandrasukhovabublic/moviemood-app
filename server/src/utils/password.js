import crypto from 'node:crypto';

// Пароль ніколи не зберігається відкритим текстом: рахуємо хеш scrypt з унікальною «сіллю».
// Формат у базі: "сіль:хеш".
export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${hash}`;
}

// Порівнюємо хеш введеного пароля зі збереженим. timingSafeEqual захищає від атак за часом відповіді.
export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(password, salt, 32);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, 'hex'));
}

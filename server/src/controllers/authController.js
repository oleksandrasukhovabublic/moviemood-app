import crypto from 'node:crypto';
import { db, saveDb } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { signToken } from '../utils/jwt.js';
import { attemptKey, isBlocked, recordFailure, resetAttempts } from '../utils/loginAttempts.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { cleanString, makeInitials, validateCredentials } from '../utils/validate.js';

// Користувача віддаємо клієнту без хеша пароля
export const publicUser = ({ password: _password, ...user }) => user;

// POST /api/auth/register → 201 { token, user }
export function register(req, res) {
  const name = cleanString(req.body.name);
  const email = cleanString(req.body.email).toLowerCase();
  const password = String(req.body.password ?? '');

  validateCredentials({ name, email, password });
  if (db.users.some((user) => user.email === email)) {
    throw new HttpError(409, 'Користувач з таким email вже існує');
  }

  const user = {
    id: crypto.randomUUID(),
    email,
    password: hashPassword(password),
    name,
    handle: `@${email.split('@')[0]}`,
    bio: '',
    initials: makeInitials(name),
    avatar: '',
    favorites: [],
    watchlist: [],
    watched: [],
    collections: [],
  };
  db.users.push(user);
  saveDb();

  // після реєстрації користувач одразу авторизований
  res.status(201).json({ token: signToken(user.id), user: publicUser(user) });
}

// POST /api/auth/login → { token, user }
export function login(req, res) {
  const email = cleanString(req.body.email).toLowerCase();
  const password = String(req.body.password ?? '');
  const key = attemptKey(req.ip, email);

  if (isBlocked(key)) {
    throw new HttpError(429, 'Забагато невдалих спроб входу. Спробуйте за кілька хвилин');
  }

  const user = db.users.find((item) => item.email === email);

  // однакове повідомлення і для «немає такого email», і для «невірний пароль»:
  // так зловмисник не дізнається, які email зареєстровані
  if (!user || !verifyPassword(password, user.password)) {
    recordFailure(key);
    throw new HttpError(401, 'Невірний email або пароль');
  }

  resetAttempts(key);
  res.json({ token: signToken(user.id), user: publicUser(user) });
}

// GET /api/auth/me → поточний користувач (за токеном). Використовується для відновлення сесії.
export function me(req, res) {
  res.json(publicUser(req.user));
}

// POST /api/auth/logout → 204. Токен stateless, тому «виходимо», додаючи його id до чорного списку.
export function logout(req, res) {
  if (req.tokenPayload) {
    db.revokedTokens.push({ jti: req.tokenPayload.jti, exp: req.tokenPayload.exp });
    saveDb();
  }
  res.status(204).end();
}

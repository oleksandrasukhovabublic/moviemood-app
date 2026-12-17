import { db } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { verifyToken } from '../utils/jwt.js';

// Дістає користувача з заголовка Authorization: Bearer <токен>.
// Повертає null, якщо токена немає, він підроблений, прострочений або відкликаний.
function resolveUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;

  const payload = verifyToken(header.slice(7));
  if (!payload || db.revokedTokens.some((token) => token.jti === payload.jti)) return null;

  const user = db.users.find((item) => item.id === payload.sub);
  if (!user) return null;

  req.tokenPayload = payload;
  return user;
}

// Обов'язкова авторизація: без дійсного токена повертаємо 401.
// Текст помилки використовує фронтенд, тому змінювати його не можна.
export function authRequired(req, res, next) {
  const user = resolveUser(req);
  if (!user) return next(new HttpError(401, 'Необхідна авторизація'));
  req.user = user;
  return next();
}

// Необов'язкова авторизація: якщо токен є — знаємо користувача, якщо ні — працюємо як з гостем
// (наприклад, рекомендації для гостя й для авторизованого відрізняються).
export function authOptional(req, res, next) {
  req.user = resolveUser(req);
  next();
}

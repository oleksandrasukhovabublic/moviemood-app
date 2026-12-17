import { HttpError } from '../utils/HttpError.js';

// Запит на адресу, якої не існує
export function notFound(req, res, next) {
  next(new HttpError(404, 'Ресурс не знайдено'));
}

// Єдине місце обробки помилок: усі відповіді мають вигляд { "message": "..." }
// (чотири параметри — так Express розпізнає error-middleware)
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Некоректний JSON у тілі запиту' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Запит занадто великий (максимум 6 МБ)' });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  // деталі внутрішніх помилок клієнту не показуємо
  return res.status(status).json({
    message: status >= 500 ? 'Внутрішня помилка сервера' : err.message,
  });
}

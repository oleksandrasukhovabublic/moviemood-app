import { config } from '../config/index.js';
import { HttpError } from './HttpError.js';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Значення з тіла запиту → обрізаний рядок (навіть якщо прийшло число чи undefined)
export const cleanString = (value) => String(value ?? '').trim();

export function validateCredentials({ name, email, password }) {
  if (!name || !email || !password) throw new HttpError(400, 'Заповніть усі поля');
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Введіть коректний email');
  if (password.length < config.passwordMinLength) {
    throw new HttpError(400, `Пароль має містити щонайменше ${config.passwordMinLength} символів`);
  }
}

// «Саша Коваль» → «СК»
export function makeInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

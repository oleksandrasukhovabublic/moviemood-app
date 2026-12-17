// Налаштування сервера. Значення беруться зі змінних оточення (див. .env.example),
// а якщо їх не задано — використовуються безпечні для розробки значення за замовчуванням.
const origins = process.env.CORS_ORIGIN?.split(',')
  .map((item) => item.trim())
  .filter(Boolean);

export const config = {
  port: Number(process.env.PORT) || 3001,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 60 * 60 * 24 * 7,
  // true = дозволити будь-який origin (зручно для розробки)
  corsOrigin: origins?.length ? origins : true,
  passwordMinLength: 6,
  // захист від підбору пароля: після N невдалих входів — блокування на певний час
  maxFailedLogins: Number(process.env.MAX_FAILED_LOGINS) || 5,
  loginBlockMs: 15 * 60 * 1000,
};

if (!process.env.JWT_SECRET && process.env.NODE_ENV !== 'test') {
  console.warn('[config] JWT_SECRET не задано — використано значення для розробки');
}

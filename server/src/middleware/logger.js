// Виводить у консоль кожен запит: метод, адреса, статус, час виконання
export function logger(req, res, next) {
  if (process.env.NODE_ENV === 'test') return next();

  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  return next();
}

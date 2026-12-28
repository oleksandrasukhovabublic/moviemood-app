// Express 4 сам не ловить помилки в async-функціях. Ця обгортка передає їх у next(),
// тобто в errorHandler, і сервер не «зависає» та не падає.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve()
    .then(() => handler(req, res, next))
    .catch(next);

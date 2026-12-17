import { vi } from 'vitest';

export const jsonResponse = (status, data) => ({
  ok: status >= 200 && status < 300,
  status,
  json: () => Promise.resolve(data),
});

// reply(404, { message: '...' }) — відповідь із потрібним статусом
export const reply = (status, data) => ({ __status: status, data });

// Підміняє глобальний fetch. routes: { 'GET /movies': [...], 'POST /auth/login': ({ body }) => ... }
// Значення може бути даними, функцією, reply(...) або Error (імітація «сервер вимкнений»).
export function mockFetch(routes = {}) {
  const fetchMock = vi.fn((url, init = {}) => {
    const method = (init.method || 'GET').toUpperCase();
    const full = String(url).replace(/^\/api/, '');
    const handler = routes[`${method} ${full}`] ?? routes[`${method} ${full.split('?')[0]}`];

    if (handler === undefined) {
      return Promise.resolve(jsonResponse(404, { message: `Not mocked: ${method} ${full}` }));
    }

    const body = init.body ? JSON.parse(init.body) : undefined;
    const result = typeof handler === 'function' ? handler({ body, url: full, init }) : handler;

    if (result instanceof Error) return Promise.reject(result);
    if (result && result.__status)
      return Promise.resolve(jsonResponse(result.__status, result.data));
    return Promise.resolve(jsonResponse(200, result));
  });

  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

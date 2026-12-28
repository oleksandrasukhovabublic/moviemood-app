import { describe, expect, it } from 'vitest';
import { mockFetch } from '../test/mockFetch';
import { authService } from './authService';

const lastCall = (fetchMock) => {
  const [url, init] = fetchMock.mock.calls.at(-1);
  return { url, method: init.method, body: init.body ? JSON.parse(init.body) : undefined };
};

describe('authService', () => {
  it('login надсилає лише email і пароль', async () => {
    const fetchMock = mockFetch({ 'POST /auth/login': { token: 't', user: { id: 'u1' } } });

    const result = await authService.login({ email: 'a@b.com', password: '123456', extra: 1 });

    expect(result.token).toBe('t');
    expect(lastCall(fetchMock)).toEqual({
      url: '/api/auth/login',
      method: 'POST',
      body: { email: 'a@b.com', password: '123456' },
    });
  });

  it('register надсилає імʼя, email і пароль', async () => {
    const fetchMock = mockFetch({ 'POST /auth/register': { token: 't' } });

    await authService.register({ name: 'Іван', email: 'a@b.com', password: 'secret1', x: 1 });

    expect(lastCall(fetchMock).body).toEqual({
      name: 'Іван',
      email: 'a@b.com',
      password: 'secret1',
    });
  });

  it('getCurrentUser робить GET /auth/me', async () => {
    const fetchMock = mockFetch({ 'GET /auth/me': { id: 'u1' } });

    expect(await authService.getCurrentUser()).toEqual({ id: 'u1' });
    expect(lastCall(fetchMock).url).toBe('/api/auth/me');
  });

  it('logout робить POST /auth/logout', async () => {
    const fetchMock = mockFetch({ 'POST /auth/logout': { __status: 204 } });

    await authService.logout();

    expect(lastCall(fetchMock)).toMatchObject({ url: '/api/auth/logout', method: 'POST' });
  });
});

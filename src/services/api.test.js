import { describe, expect, it, vi } from 'vitest';
import { AUTH_EXPIRED_EVENT } from '../utils/constants';
import { mockFetch, reply } from '../test/mockFetch';
import { api, ApiError, apiRequest } from './api';
import { storageService } from './storageService';

describe('apiRequest', () => {
  it('виконує GET за адресою /api і повертає JSON', async () => {
    const fetchMock = mockFetch({ 'GET /movies': [{ id: 1 }] });

    const data = await apiRequest('/movies');

    expect(data).toEqual([{ id: 1 }]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/movies');
    expect(init.method).toBe('GET');
    expect(init.headers.Authorization).toBeUndefined();
  });

  it('додає токен у заголовок Authorization', async () => {
    storageService.setToken('abc');
    const fetchMock = mockFetch({ 'GET /auth/me': { id: 'u1' } });

    await apiRequest('/auth/me');

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer abc');
  });

  it('надсилає тіло як JSON із заголовком Content-Type', async () => {
    const fetchMock = mockFetch({ 'POST /auth/login': { token: 't' } });

    await api.post('/auth/login', { email: 'a@b.com' });

    const init = fetchMock.mock.calls[0][1];
    expect(init.method).toBe('POST');
    expect(init.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body)).toEqual({ email: 'a@b.com' });
  });

  it('відповідь 204 повертає null без читання тіла', async () => {
    mockFetch({ 'DELETE /collections/c1': reply(204) });
    expect(await api.delete('/collections/c1')).toBeNull();
  });

  it('помилку сервера перетворює на ApiError із текстом і статусом', async () => {
    mockFetch({ 'GET /movies/9': reply(404, { message: 'Фільм не знайдено' }) });

    const error = await api.get('/movies/9').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.name).toBe('ApiError');
    expect(error.message).toBe('Фільм не знайдено');
    expect(error.status).toBe(404);
  });

  it('якщо сервер не повернув повідомлення, використовує загальний текст', async () => {
    mockFetch({ 'GET /x': reply(500, null) });
    const error = await api.get('/x').catch((e) => e);
    expect(error.message).toBe('Помилка запиту');
  });

  it('якщо сервер недоступний, кидає ApiError зі статусом 0', async () => {
    mockFetch({ 'GET /movies': new TypeError('Failed to fetch') });
    const error = await api.get('/movies').catch((e) => e);
    expect(error.status).toBe(0);
  });

  it('скасований запит (AbortError) пробрасує без змін', async () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' });
    mockFetch({ 'GET /movies': abort });
    const error = await api.get('/movies').catch((e) => e);
    expect(error.name).toBe('AbortError');
  });

  it('401 при наявному токені надсилає подію про закінчення сесії', async () => {
    storageService.setToken('old');
    mockFetch({ 'GET /favorites': reply(401, { message: 'Необхідна авторизація' }) });
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    await api.get('/favorites').catch(() => {});

    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('401 під час входу (невірний пароль) подію не надсилає', async () => {
    storageService.setToken('old');
    mockFetch({ 'POST /auth/login': reply(401, { message: 'Невірний email або пароль' }) });
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);

    await api.post('/auth/login', {}).catch(() => {});

    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
    expect(listener).not.toHaveBeenCalled();
  });
});

describe('api', () => {
  it('patch і delete використовують потрібні HTTP-методи', async () => {
    const fetchMock = mockFetch({ 'PATCH /profile': {}, 'DELETE /collections/1': reply(204) });

    await api.patch('/profile', { name: 'A' });
    await api.delete('/collections/1');

    expect(fetchMock.mock.calls[0][1].method).toBe('PATCH');
    expect(fetchMock.mock.calls[1][1].method).toBe('DELETE');
  });
});

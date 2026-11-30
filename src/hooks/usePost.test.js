import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockFetch, reply } from '../test/mockFetch';
import { usePost } from './usePost';

describe('usePost', () => {
  it('mutate надсилає дані й повертає відповідь сервера', async () => {
    const fetchMock = mockFetch({ 'POST /items': ({ body }) => ({ ...body, id: 7 }) });
    const { result } = renderHook(() => usePost('/items'));

    let response;
    await act(async () => {
      response = await result.current.mutate({ name: 'A' });
    });

    expect(response).toEqual({ name: 'A', id: 7 });
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('використовує вказаний HTTP-метод', async () => {
    const fetchMock = mockFetch({ 'PATCH /profile': { ok: true } });
    const { result } = renderHook(() => usePost('/profile', { method: 'PATCH' }));

    await act(async () => {
      await result.current.mutate({ bio: 'x' });
    });

    expect(fetchMock.mock.calls[0][1].method).toBe('PATCH');
  });

  it('при помилці зберігає її в error і кидає далі', async () => {
    mockFetch({ 'POST /items': reply(409, { message: 'Дубль' }) });
    const { result } = renderHook(() => usePost('/items'));

    let thrown;
    await act(async () => {
      thrown = await result.current.mutate({}).catch((e) => e);
    });

    expect(thrown.status).toBe(409);
    expect(result.current.error.message).toBe('Дубль');
    expect(result.current.loading).toBe(false);
  });
});

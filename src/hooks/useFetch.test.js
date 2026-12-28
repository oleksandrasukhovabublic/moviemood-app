import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockFetch, reply } from '../test/mockFetch';
import { useFetch } from './useFetch';

describe('useFetch', () => {
  it('спочатку loading, потім дані', async () => {
    mockFetch({ 'GET /items': [1, 2, 3] });

    const { result } = renderHook(() => useFetch('/items'));
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual([1, 2, 3]);
    expect(result.current.error).toBeNull();
  });

  it('використовує initialData до отримання відповіді', () => {
    mockFetch({ 'GET /items': [1] });
    const { result } = renderHook(() => useFetch('/items', { initialData: [] }));
    expect(result.current.data).toEqual([]);
  });

  it('якщо url = null, запит не виконується', async () => {
    const fetchMock = mockFetch({});

    const { result } = renderHook(() => useFetch(null));

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('записує помилку сервера в error', async () => {
    mockFetch({ 'GET /items': reply(404, { message: 'Немає' }) });

    const { result } = renderHook(() => useFetch('/items'));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error.status).toBe(404);
    expect(result.current.error.message).toBe('Немає');
  });

  it('refetch повторює запит', async () => {
    const fetchMock = mockFetch({ 'GET /items': [1] });
    const { result } = renderHook(() => useFetch('/items'));
    await waitFor(() => expect(result.current.loading).toBe(false));

    result.current.refetch();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it('зміна адреси або key запускає новий запит', async () => {
    const fetchMock = mockFetch({ 'GET /a': ['a'], 'GET /b': ['b'] });
    const { result, rerender } = renderHook((props) => useFetch(props.url, { key: props.key }), {
      initialProps: { url: '/a', key: 1 },
    });
    await waitFor(() => expect(result.current.data).toEqual(['a']));

    rerender({ url: '/b', key: 1 });
    await waitFor(() => expect(result.current.data).toEqual(['b']));

    rerender({ url: '/b', key: 2 });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
  });
});

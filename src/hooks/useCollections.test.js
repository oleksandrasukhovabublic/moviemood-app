import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { collections } from '../test/fixtures';
import { mockFetch, reply } from '../test/mockFetch';
import { useCollections } from './useCollections';

describe('useCollections', () => {
  it('для гостя добірок немає і запит не виконується', () => {
    const fetchMock = mockFetch({});

    const { result } = renderHook(() => useCollections(false));

    expect(result.current.collections).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('для авторизованого завантажує добірки', async () => {
    mockFetch({ 'GET /collections': collections });

    const { result } = renderHook(() => useCollections(true));
    await waitFor(() => expect(result.current.collections).toHaveLength(2));

    expect(result.current.loading).toBe(false);
  });

  it('записує помилку завантаження', async () => {
    mockFetch({ 'GET /collections': reply(500, { message: 'Збій' }) });

    const { result } = renderHook(() => useCollections(true));

    await waitFor(() => expect(result.current.error?.status).toBe(500));
    expect(result.current.loading).toBe(false);
  });

  it('create додає нову добірку в список', async () => {
    mockFetch({
      'GET /collections': [],
      'POST /collections': ({ body }) => ({ id: 'c9', title: body.title, ids: [] }),
    });
    const { result } = renderHook(() => useCollections(true));
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.create('Нова');
    });

    expect(result.current.collections).toEqual([{ id: 'c9', title: 'Нова', ids: [] }]);
  });

  it('create кидає помилку сервера (наприклад, дубль назви)', async () => {
    mockFetch({
      'GET /collections': [],
      'POST /collections': reply(409, { message: 'Добірка з такою назвою вже існує' }),
    });
    const { result } = renderHook(() => useCollections(true));
    await waitFor(() => expect(result.current.loading).toBe(false));

    let thrown;
    await act(async () => {
      thrown = await result.current.create('Дубль').catch((e) => e);
    });

    expect(thrown.status).toBe(409);
    expect(result.current.collections).toEqual([]);
  });

  it('remove прибирає добірку зі списку', async () => {
    mockFetch({ 'GET /collections': collections, 'DELETE /collections/c1': reply(204) });
    const { result } = renderHook(() => useCollections(true));
    await waitFor(() => expect(result.current.collections).toHaveLength(2));

    await act(async () => {
      await result.current.remove('c1');
    });

    expect(result.current.collections.map((c) => c.id)).toEqual(['c2']);
  });

  it('addMovie та removeMovie оновлюють добірку', async () => {
    mockFetch({
      'GET /collections': collections,
      'POST /collections/c2/movies': { id: 'c2', title: 'Затишна осінь', ids: [3] },
      'DELETE /collections/c2/movies/3': { id: 'c2', title: 'Затишна осінь', ids: [] },
    });
    const { result } = renderHook(() => useCollections(true));
    await waitFor(() => expect(result.current.collections).toHaveLength(2));

    await act(async () => {
      await result.current.addMovie('c2', 3);
    });
    expect(result.current.collections[1].ids).toEqual([3]);

    await act(async () => {
      await result.current.removeMovie('c2', 3);
    });
    expect(result.current.collections[1].ids).toEqual([]);
  });

  it('після виходу з акаунта очищає добірки', async () => {
    mockFetch({ 'GET /collections': collections });
    const { result, rerender } = renderHook((props) => useCollections(props.auth), {
      initialProps: { auth: true },
    });
    await waitFor(() => expect(result.current.collections).toHaveLength(2));

    rerender({ auth: false });

    await waitFor(() => expect(result.current.collections).toEqual([]));
  });
});

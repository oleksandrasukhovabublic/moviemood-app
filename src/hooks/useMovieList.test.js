import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockFetch, reply } from '../test/mockFetch';
import { useFavorites } from './useFavorites';
import { useMovieList } from './useMovieList';
import { useWatched } from './useWatched';
import { useWatchlist } from './useWatchlist';

describe('useMovieList', () => {
  it('для гостя список порожній і запит не виконується', () => {
    const fetchMock = mockFetch({});

    const { result } = renderHook(() => useMovieList('favorites', false));

    expect(result.current.ids).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('для авторизованого завантажує список із сервера', async () => {
    mockFetch({ 'GET /favorites': [2, 4] });

    const { result } = renderHook(() => useMovieList('favorites', true));

    await waitFor(() => expect(result.current.ids).toEqual([2, 4]));
  });

  it('після виходу з акаунта очищає список', async () => {
    mockFetch({ 'GET /favorites': [2] });
    const { result, rerender } = renderHook((props) => useMovieList('favorites', props.auth), {
      initialProps: { auth: true },
    });
    await waitFor(() => expect(result.current.ids).toEqual([2]));

    rerender({ auth: false });

    await waitFor(() => expect(result.current.ids).toEqual([]));
  });

  it('записує помилку завантаження', async () => {
    mockFetch({ 'GET /favorites': reply(500, { message: 'Збій' }) });

    const { result } = renderHook(() => useMovieList('favorites', true));

    await waitFor(() => expect(result.current.error?.status).toBe(500));
  });

  it('toggle додає фільм оптимістично й підтверджує відповіддю сервера', async () => {
    mockFetch({ 'GET /favorites': [], 'POST /favorites/3': [3] });
    const { result } = renderHook(() => useMovieList('favorites', true));
    await waitFor(() => expect(result.current.ids).toEqual([]));

    let outcome;
    await act(async () => {
      outcome = await result.current.toggle(3);
    });

    expect(outcome).toEqual({ ids: [3], added: true });
    expect(result.current.ids).toEqual([3]);
  });

  it('toggle прибирає фільм, який уже є в списку', async () => {
    mockFetch({ 'GET /favorites': [3], 'DELETE /favorites/3': [] });
    const { result } = renderHook(() => useMovieList('favorites', true));
    await waitFor(() => expect(result.current.ids).toEqual([3]));

    let outcome;
    await act(async () => {
      outcome = await result.current.toggle(3);
    });

    expect(outcome).toEqual({ ids: [], added: false });
    expect(result.current.ids).toEqual([]);
  });

  it('якщо сервер повернув помилку, список відкочується і помилка кидається далі', async () => {
    mockFetch({ 'GET /favorites': [1], 'POST /favorites/3': reply(500, { message: 'Збій' }) });
    const { result } = renderHook(() => useMovieList('favorites', true));
    await waitFor(() => expect(result.current.ids).toEqual([1]));

    let thrown;
    await act(async () => {
      thrown = await result.current.toggle(3).catch((e) => e);
    });

    expect(thrown.status).toBe(500);
    expect(result.current.ids).toEqual([1]);
    expect(result.current.error.status).toBe(500);
  });
});

describe('обгортки списків', () => {
  it('useFavorites, useWatchlist і useWatched звертаються до своїх адрес', async () => {
    const fetchMock = mockFetch({
      'GET /favorites': [1],
      'GET /watchlist': [2],
      'GET /watched': [3],
    });

    const favorites = renderHook(() => useFavorites(true));
    const watchlist = renderHook(() => useWatchlist(true));
    const watched = renderHook(() => useWatched(true));

    await waitFor(() => expect(favorites.result.current.ids).toEqual([1]));
    await waitFor(() => expect(watchlist.result.current.ids).toEqual([2]));
    await waitFor(() => expect(watched.result.current.ids).toEqual([3]));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});

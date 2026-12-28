import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { movies } from '../test/fixtures';
import { mockFetch, reply } from '../test/mockFetch';
import { useMovie, useMovies, useRecommendations } from './useMovies';

describe('useMovies', () => {
  it('завантажує каталог', async () => {
    mockFetch({ 'GET /movies': movies });

    const { result } = renderHook(() => useMovies());
    expect(result.current.movies).toEqual([]);

    await waitFor(() => expect(result.current.movies).toHaveLength(3));
  });

  it('передає фільтри у рядок запиту', async () => {
    const fetchMock = mockFetch({ 'GET /movies': [] });

    renderHook(() => useMovies({ genre: 'Drama', mood: 'all' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0][0]).toBe('/api/movies?genre=Drama');
  });

  it('повертає порожній масив, якщо сервер повернув помилку', async () => {
    mockFetch({ 'GET /movies': reply(500, { message: 'Збій' }) });

    const { result } = renderHook(() => useMovies());

    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current.movies).toEqual([]);
  });
});

describe('useMovie', () => {
  it('завантажує один фільм', async () => {
    mockFetch({ 'GET /movies/2': movies[1] });

    const { result } = renderHook(() => useMovie('2'));

    await waitFor(() => expect(result.current.movie).toEqual(movies[1]));
  });

  it('якщо фільму немає — помилка 404', async () => {
    mockFetch({ 'GET /movies/9': reply(404, { message: 'Фільм не знайдено' }) });

    const { result } = renderHook(() => useMovie('9'));

    await waitFor(() => expect(result.current.error?.status).toBe(404));
    expect(result.current.movie).toBeNull();
  });

  it('відкидає дані попереднього фільму, коли id змінився', async () => {
    mockFetch({ 'GET /movies/1': movies[0], 'GET /movies/2': movies[1] });
    const { result, rerender } = renderHook((props) => useMovie(props.id), {
      initialProps: { id: '1' },
    });
    await waitFor(() => expect(result.current.movie?.id).toBe(1));

    rerender({ id: '2' });

    expect(result.current.movie).toBeNull();
    await waitFor(() => expect(result.current.movie?.id).toBe(2));
  });

  it('без id запит не виконується', () => {
    const fetchMock = mockFetch({});
    const { result } = renderHook(() => useMovie(undefined));
    expect(result.current.movie).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('useRecommendations', () => {
  it('завантажує рекомендації під настрій', async () => {
    const fetchMock = mockFetch({
      'GET /movies/recommendations?mood=cozy': [{ ...movies[2], match: 91 }],
    });

    const { result } = renderHook(() => useRecommendations('cozy', false));

    await waitFor(() => expect(result.current.recommendations).toHaveLength(1));
    expect(fetchMock.mock.calls[0][0]).toBe('/api/movies/recommendations?mood=cozy');
  });

  it('без настрою запит не виконується', () => {
    const fetchMock = mockFetch({});
    const { result } = renderHook(() => useRecommendations(null, false));
    expect(result.current.recommendations).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('після входу в акаунт рекомендації завантажуються заново', async () => {
    const fetchMock = mockFetch({ 'GET /movies/recommendations?mood=cozy': [] });
    const { rerender } = renderHook((props) => useRecommendations('cozy', props.auth), {
      initialProps: { auth: false },
    });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    rerender({ auth: true });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });
});

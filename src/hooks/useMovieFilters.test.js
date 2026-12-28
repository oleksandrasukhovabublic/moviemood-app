import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { movies } from '../test/fixtures';
import { mockFetch } from '../test/mockFetch';
import { DEFAULT_FILTERS, useMovieFilters } from './useMovieFilters';

describe('useMovieFilters', () => {
  it('починає зі стандартних фільтрів і завантажує каталог', async () => {
    const fetchMock = mockFetch({ 'GET /movies': movies });

    const { result } = renderHook(() => useMovieFilters());

    expect(result.current.filters).toEqual(DEFAULT_FILTERS);
    await waitFor(() => expect(result.current.movies).toHaveLength(3));
    expect(fetchMock.mock.calls[0][0]).toBe('/api/movies?year=1990&rating=6&sort=popular');
  });

  it('updateFilter змінює фільтр і після затримки перезавантажує список', async () => {
    const fetchMock = mockFetch({ 'GET /movies': movies });
    const { result } = renderHook(() => useMovieFilters());
    await waitFor(() => expect(result.current.movies).toHaveLength(3));

    act(() => result.current.updateFilter('genre', 'Drama'));

    expect(result.current.filters.genre).toBe('Drama');
    await waitFor(
      () =>
        expect(fetchMock.mock.calls.at(-1)[0]).toBe(
          '/api/movies?genre=Drama&year=1990&rating=6&sort=popular'
        ),
      { timeout: 2000 }
    );
  });

  it('додає пошуковий запит у параметри', async () => {
    const fetchMock = mockFetch({ 'GET /movies': movies });

    renderHook(() => useMovieFilters('dune'));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0][0]).toContain('search=dune');
  });

  it('resetFilters повертає стандартні значення', async () => {
    mockFetch({ 'GET /movies': movies });
    const { result } = renderHook(() => useMovieFilters());
    act(() => result.current.updateFilter('rating', 8));

    act(() => result.current.resetFilters());

    expect(result.current.filters).toEqual(DEFAULT_FILTERS);
  });
});

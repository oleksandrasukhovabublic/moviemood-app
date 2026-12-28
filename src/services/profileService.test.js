import { describe, expect, it } from 'vitest';
import { mockFetch } from '../test/mockFetch';
import { profileService } from './profileService';

describe('profileService', () => {
  it('getList отримує список за назвою', async () => {
    const fetchMock = mockFetch({ 'GET /favorites': [1, 2] });

    expect(await profileService.getList('favorites')).toEqual([1, 2]);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/favorites');
  });

  it('addToList додає фільм у список (POST)', async () => {
    const fetchMock = mockFetch({ 'POST /watchlist/3': [3] });

    expect(await profileService.addToList('watchlist', 3)).toEqual([3]);
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
  });

  it('removeFromList прибирає фільм зі списку (DELETE)', async () => {
    const fetchMock = mockFetch({ 'DELETE /watched/3': [] });

    expect(await profileService.removeFromList('watched', 3)).toEqual([]);
    expect(fetchMock.mock.calls[0][1].method).toBe('DELETE');
  });
});

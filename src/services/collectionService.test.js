import { describe, expect, it } from 'vitest';
import { mockFetch, reply } from '../test/mockFetch';
import { collectionService } from './collectionService';

describe('collectionService', () => {
  it('getAll отримує добірки', async () => {
    const fetchMock = mockFetch({ 'GET /collections': [{ id: 'c1' }] });

    expect(await collectionService.getAll()).toEqual([{ id: 'c1' }]);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/collections');
  });

  it('create надсилає назву добірки', async () => {
    const fetchMock = mockFetch({ 'POST /collections': { id: 'c9', title: 'Нова', ids: [] } });

    const created = await collectionService.create('Нова');

    expect(created.id).toBe('c9');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ title: 'Нова' });
  });

  it('remove видаляє добірку за id', async () => {
    const fetchMock = mockFetch({ 'DELETE /collections/c1': reply(204) });

    await collectionService.remove('c1');

    expect(fetchMock.mock.calls[0][0]).toBe('/api/collections/c1');
    expect(fetchMock.mock.calls[0][1].method).toBe('DELETE');
  });

  it('addMovie та removeMovie працюють з фільмом у добірці', async () => {
    const fetchMock = mockFetch({
      'POST /collections/c1/movies': { id: 'c1', ids: [5] },
      'DELETE /collections/c1/movies/5': { id: 'c1', ids: [] },
    });

    expect((await collectionService.addMovie('c1', 5)).ids).toEqual([5]);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ movieId: 5 });

    expect((await collectionService.removeMovie('c1', 5)).ids).toEqual([]);
    expect(fetchMock.mock.calls[1][0]).toBe('/api/collections/c1/movies/5');
  });
});

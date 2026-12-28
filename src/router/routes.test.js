import { describe, expect, it } from 'vitest';
import { moviePath, ROUTES } from './routes';

describe('routes', () => {
  it('містить усі адреси сайту', () => {
    expect(ROUTES).toEqual({
      home: '/',
      catalog: '/catalog',
      movie: '/movie/:movieId',
      profile: '/profile',
    });
  });

  it('moviePath будує адресу сторінки фільму', () => {
    expect(moviePath(3)).toBe('/movie/3');
  });
});

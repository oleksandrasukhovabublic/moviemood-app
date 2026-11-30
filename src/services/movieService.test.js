import { describe, expect, it } from 'vitest';
import { buildQuery, movieService } from './movieService';

describe('buildQuery', () => {
  it('перетворює параметри на рядок запиту', () => {
    expect(buildQuery({ genre: 'Drama', year: 2000 })).toBe('?genre=Drama&year=2000');
  });

  it('пропускає порожні значення та «all»', () => {
    expect(buildQuery({ mood: 'all', genre: '', search: undefined, sort: null })).toBe('');
  });

  it('екранує спеціальні символи', () => {
    expect(buildQuery({ search: 'Dune 2' })).toBe('?search=Dune+2');
  });

  it('працює без аргументів', () => {
    expect(buildQuery()).toBe('');
  });
});

describe('movieService', () => {
  it('будує адреси API', () => {
    expect(movieService.listUrl({ genre: 'Comedy' })).toBe('/movies?genre=Comedy');
    expect(movieService.listUrl()).toBe('/movies');
    expect(movieService.detailsUrl(3)).toBe('/movies/3');
    expect(movieService.recommendationsUrl('cozy')).toBe('/movies/recommendations?mood=cozy');
  });
});

import { describe, expect, it } from 'vitest';
import { formatMovieRuntime } from './formatMovieRuntime';

describe('formatMovieRuntime', () => {
  it('форматує години й хвилини українською за замовчуванням', () => {
    expect(formatMovieRuntime(166)).toBe('2 год 46 хв');
  });

  it('форматує англійською', () => {
    expect(formatMovieRuntime(166, 'en')).toBe('2 h 46 m');
  });

  it('для короткого фільму показує лише хвилини', () => {
    expect(formatMovieRuntime(45, 'ua')).toBe('45 хв');
    expect(formatMovieRuntime(45, 'en')).toBe('45 m');
  });

  it('для повних годин не показує хвилини', () => {
    expect(formatMovieRuntime(120, 'ua')).toBe('2 год');
  });

  it('якщо тривалості немає, повертає порожній рядок', () => {
    expect(formatMovieRuntime(0)).toBe('');
    expect(formatMovieRuntime(undefined)).toBe('');
  });
});

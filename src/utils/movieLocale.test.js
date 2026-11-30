import { describe, expect, it } from 'vitest';
import { genreLabel, movieTitle } from './movieLocale';

describe('movieTitle', () => {
  it('українською повертає переклад за id', () => {
    expect(movieTitle({ id: 1, title: 'Dune: Part Two' }, 'ua')).toBe('Паралельні життя');
  });

  it('якщо перекладу немає, лишає оригінальну назву', () => {
    expect(movieTitle({ id: 999, title: 'Unknown' }, 'ua')).toBe('Unknown');
  });

  it('англійською завжди оригінальна назва', () => {
    expect(movieTitle({ id: 1, title: 'Dune: Part Two' }, 'en')).toBe('Dune: Part Two');
  });

  it('мова за замовчуванням — українська', () => {
    expect(movieTitle({ id: 3, title: 'Sunny Hours' })).toBe('Сонячні години');
  });
});

describe('genreLabel', () => {
  it('перекладає відомі жанри українською', () => {
    expect(genreLabel('Sci-Fi', 'ua')).toBe('Фантастика');
    expect(genreLabel('Drama')).toBe('Драма');
  });

  it('невідомий жанр лишає як є', () => {
    expect(genreLabel('Western', 'ua')).toBe('Western');
  });

  it('англійською повертає жанр без змін', () => {
    expect(genreLabel('Comedy', 'en')).toBe('Comedy');
  });
});

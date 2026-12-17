import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import MovieGrid from './MovieGrid';

const baseProps = {
  movies,
  favoriteIds: [2],
  watchlistIds: [3],
  onFavorite: vi.fn(),
  onWatchlist: vi.fn(),
  onOpenMovie: vi.fn(),
  language: 'ua',
};

describe('MovieGrid', () => {
  it('показує картку для кожного фільму', () => {
    render(<MovieGrid {...baseProps} />);

    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByRole('heading', { name: 'Сонячні години' })).toBeInTheDocument();
  });

  it('позначає улюблені й заплановані фільми за списками id', () => {
    render(<MovieGrid {...baseProps} />);

    const favorites = screen.getAllByTitle('Улюблене');
    const watchlist = screen.getAllByTitle('Хочу подивитися');
    expect(favorites.map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(watchlist.map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ]);
  });

  it('передає обробники в картки', () => {
    const onFavorite = vi.fn();
    render(<MovieGrid {...baseProps} onFavorite={onFavorite} />);

    fireEvent.click(screen.getAllByTitle('Улюблене')[0]);

    expect(onFavorite).toHaveBeenCalledWith(movies[0]);
  });

  it('renderExtra додає вміст під кожною карткою', () => {
    render(
      <MovieGrid
        {...baseProps}
        itemClassName="item"
        renderExtra={(movie) => <button>Прибрати {movie.id}</button>}
      />
    );

    expect(screen.getByRole('button', { name: 'Прибрати 2' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('підтримує варіант catalog', () => {
    render(<MovieGrid {...baseProps} variant="catalog" movies={[movies[0]]} />);
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });
});

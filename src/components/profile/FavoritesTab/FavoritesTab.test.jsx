import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import FavoritesTab from './FavoritesTab';

const gridProps = {
  favoriteIds: [1],
  watchlistIds: [],
  onFavorite: vi.fn(),
  onWatchlist: vi.fn(),
  onOpenMovie: vi.fn(),
};

describe('FavoritesTab', () => {
  it('показує заголовок і улюблені фільми', () => {
    render(<FavoritesTab movies={[movies[0], movies[1]]} language="ua" {...gridProps} />);

    expect(screen.getByRole('heading', { name: 'Улюблені фільми' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('передає обробники в картки', () => {
    const onOpenMovie = vi.fn();
    render(
      <FavoritesTab movies={[movies[0]]} language="ua" {...gridProps} onOpenMovie={onOpenMovie} />
    );

    fireEvent.click(screen.getByAltText('Постер фільму Паралельні життя'));

    expect(onOpenMovie).toHaveBeenCalledWith(movies[0]);
  });

  it('англійською використовує англійський заголовок', () => {
    render(<FavoritesTab movies={[]} language="en" {...gridProps} />);
    expect(screen.getByRole('heading', { name: 'Favorite movies' })).toBeInTheDocument();
  });
});

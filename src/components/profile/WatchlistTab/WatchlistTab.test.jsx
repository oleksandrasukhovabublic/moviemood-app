import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import WatchlistTab from './WatchlistTab';

const setup = (props = {}) => {
  const onToggleWatched = vi.fn();
  render(
    <WatchlistTab
      movies={[movies[0], movies[2]]}
      watchedIds={[3]}
      onToggleWatched={onToggleWatched}
      language="ua"
      favoriteIds={[]}
      watchlistIds={[1, 3]}
      onFavorite={() => {}}
      onWatchlist={() => {}}
      onOpenMovie={() => {}}
      {...props}
    />
  );
  return { onToggleWatched };
};

describe('WatchlistTab', () => {
  it('показує заголовок і фільми зі списку', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Заплановані' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('під кожним фільмом є прапорець «Переглянуто» зі станом із watchedIds', () => {
    setup();

    const boxes = screen.getAllByRole('checkbox');
    expect(boxes).toHaveLength(2);
    expect(boxes[0]).not.toBeChecked();
    expect(boxes[1]).toBeChecked();
    expect(screen.getAllByText('Переглянуто')).toHaveLength(2);
  });

  it('клік по прапорцю викликає onToggleWatched із фільмом', () => {
    const { onToggleWatched } = setup();

    fireEvent.click(screen.getAllByRole('checkbox')[0]);

    expect(onToggleWatched).toHaveBeenCalledWith(movies[0]);
  });

  it('англійською використовує англійські підписи', () => {
    setup({ language: 'en' });

    expect(screen.getByRole('heading', { name: 'Watchlist' })).toBeInTheDocument();
    expect(screen.getAllByText('Watched')).toHaveLength(2);
  });
});

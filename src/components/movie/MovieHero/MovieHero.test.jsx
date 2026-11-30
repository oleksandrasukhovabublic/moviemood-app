import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import MovieHero from './MovieHero';

const setup = (props = {}) => {
  const handlers = {
    onBack: vi.fn(),
    onFavorite: vi.fn(),
    onWatchlist: vi.fn(),
    onTrailer: vi.fn(),
    onCollection: vi.fn(),
  };
  render(
    <MovieHero
      movie={movies[0]}
      language="ua"
      isFavorite={false}
      isWatchlisted={false}
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

describe('MovieHero', () => {
  it('показує назву, постер, метадані й сюжет', () => {
    setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Паралельні життя' })).toBeInTheDocument();
    expect(screen.getByAltText('Паралельні життя')).toHaveAttribute('src', '/posters/1.jpg');
    expect(screen.getByText('★ 8.6')).toBeInTheDocument();
    expect(screen.getByText('2 год 46 хв')).toBeInTheDocument();
    expect(screen.getByText('Paul Atreides unites with the Fremen.')).toBeInTheDocument();
  });

  it('кнопка «Назад» викликає onBack', () => {
    const { onBack } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Назад/ }));

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('передає дії в MovieActions', () => {
    const { onTrailer, onFavorite, onWatchlist, onCollection } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Дивитися трейлер/ }));
    fireEvent.click(screen.getByRole('button', { name: /Вподобати/ }));
    fireEvent.click(screen.getByRole('button', { name: /В список/ }));
    fireEvent.click(screen.getByRole('button', { name: /До добірки/ }));

    expect(onTrailer).toHaveBeenCalled();
    expect(onFavorite).toHaveBeenCalled();
    expect(onWatchlist).toHaveBeenCalled();
    expect(onCollection).toHaveBeenCalled();
  });

  it('англійською показує оригінальну назву', () => {
    setup({ language: 'en' });
    expect(screen.getByRole('heading', { level: 1, name: 'Dune: Part Two' })).toBeInTheDocument();
  });
});

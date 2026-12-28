import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import MovieCard from './MovieCard';

const movie = movies[0];

const setup = (props = {}) => {
  const handlers = { onFavorite: vi.fn(), onWatchlist: vi.fn(), onOpenMovie: vi.fn() };
  const utils = render(
    <MovieCard movie={movie} isFavorite={false} isWatchlisted={false} {...handlers} {...props} />
  );
  return { ...handlers, ...utils };
};

describe('MovieCard', () => {
  it('показує українську назву, рік, жанр і постер', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Паралельні життя' })).toBeInTheDocument();
    expect(screen.getByText('2024 · Фантастика')).toBeInTheDocument();
    expect(screen.getByAltText('Постер фільму Паралельні життя')).toHaveAttribute(
      'src',
      '/posters/1.jpg'
    );
  });

  it('англійською показує оригінальну назву й жанр', () => {
    setup({ language: 'en' });

    expect(screen.getByRole('heading', { name: 'Dune: Part Two' })).toBeInTheDocument();
    expect(screen.getByText('2024 · Sci-Fi')).toBeInTheDocument();
    expect(screen.getByText('166 min · Timothée Chalamet, Zendaya')).toBeInTheDocument();
  });

  it('показує рейтинг і сюжет', () => {
    setup();

    expect(screen.getByText('★ 8.6')).toBeInTheDocument();
    expect(screen.getByText('Paul Atreides unites with the Fremen.')).toBeInTheDocument();
  });

  it('клік по постеру відкриває фільм', () => {
    const { onOpenMovie } = setup();

    fireEvent.click(screen.getByAltText('Постер фільму Паралельні життя'));

    expect(onOpenMovie).toHaveBeenCalledWith(movie);
  });

  it('Enter і пробіл на постері відкривають фільм, інші клавіші ні', () => {
    const { onOpenMovie } = setup();
    const poster = screen.getByAltText('Постер фільму Паралельні життя').closest('[role="button"]');

    fireEvent.keyDown(poster, { key: 'Enter' });
    fireEvent.keyDown(poster, { key: ' ' });
    fireEvent.keyDown(poster, { key: 'a' });

    expect(onOpenMovie).toHaveBeenCalledTimes(2);
  });

  it('кнопки «Улюблене» та «Хочу подивитися» не відкривають фільм', () => {
    const { onFavorite, onWatchlist, onOpenMovie } = setup();

    fireEvent.click(screen.getByTitle('Улюблене'));
    fireEvent.click(screen.getByTitle('Хочу подивитися'));

    expect(onFavorite).toHaveBeenCalledWith(movie);
    expect(onWatchlist).toHaveBeenCalledWith(movie);
    expect(onOpenMovie).not.toHaveBeenCalled();
  });

  it('відображає стан улюбленого та запланованого через aria-pressed', () => {
    setup({ isFavorite: true, isWatchlisted: true });

    expect(screen.getByTitle('Улюблене')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTitle('Хочу подивитися')).toHaveAttribute('aria-pressed', 'true');
  });

  it('не падає без обробників', () => {
    render(<MovieCard movie={movie} />);

    fireEvent.click(screen.getByTitle('Улюблене'));
    fireEvent.click(screen.getByTitle('Хочу подивитися'));
    fireEvent.click(screen.getByAltText('Постер фільму Паралельні життя'));
    fireEvent.keyDown(
      screen.getByAltText('Постер фільму Паралельні життя').closest('[role="button"]'),
      { key: 'Enter' }
    );

    expect(screen.getByRole('heading', { name: 'Паралельні життя' })).toBeInTheDocument();
  });

  it('для фільму без жанрів, акторів і тривалості використовує значення за замовчуванням', () => {
    const bare = { id: 99, title: 'Bare', year: 2000, rating: 7, poster: '/p.jpg', plot: 'x' };
    render(<MovieCard movie={bare} language="ua" />);

    expect(screen.getByText('2000 · Драма')).toBeInTheDocument();
    expect(screen.getByText('120 хв')).toBeInTheDocument();
  });
});

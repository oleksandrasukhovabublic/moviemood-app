import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies, user } from '../test/fixtures';
import { mockFetch } from '../test/mockFetch';
import { makeAuth, makeAuthenticated, renderWithContexts } from '../test/utils';
import AppRouter from './AppRouter';

const movieProps = {
  movies,
  moviesLoading: false,
  moviesError: null,
  onReload: vi.fn(),
  search: '',
  user: null,
  isAuthenticated: false,
  favoriteIds: [],
  watchlistIds: [],
  onFavorite: vi.fn(),
  onWatchlist: vi.fn(),
  onOpenMovie: vi.fn(),
  onRequireAuth: vi.fn(),
  collections,
  onAddToCollection: vi.fn(),
  onCreateCollection: vi.fn(),
  language: 'ua',
};

const profileProps = {
  profile: user,
  watchedIds: [],
  onToggleWatched: vi.fn(),
  onDeleteCollection: vi.fn(),
  onRemoveFromCollection: vi.fn(),
  onEdit: vi.fn(),
  onLogout: vi.fn(),
};

const setup = (route, auth = makeAuth()) => {
  mockFetch({
    'GET /movies': movies,
    'GET /movies/1': movies[0],
    'GET /movies/recommendations': [],
  });
  return renderWithContexts(
    <AppRouter
      headerProps={{ theme: 'dark', onToggleTheme: vi.fn(), onLogout: vi.fn() }}
      movieProps={movieProps}
      profileProps={profileProps}
      language="ua"
    />,
    { route, auth }
  );
};

describe('AppRouter', () => {
  it('адреса «/» відкриває головну сторінку всередині спільної оболонки', async () => {
    setup('/');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ласкаво просимо');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('адреса «/catalog» відкриває каталог', () => {
    setup('/catalog');
    expect(screen.getByRole('heading', { level: 1, name: 'Каталог фільмів' })).toBeInTheDocument();
  });

  it('адреса «/movie/:id» відкриває сторінку фільму', async () => {
    setup('/movie/1');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Паралельні життя' })
    ).toBeInTheDocument();
  });

  it('авторизований користувач бачить /profile', () => {
    setup('/profile', makeAuthenticated());
    expect(screen.getByRole('heading', { level: 1, name: 'Саша Коваль' })).toBeInTheDocument();
  });

  it('гостя з /profile перекидає на головну', () => {
    const { modals } = setup('/profile', makeAuth());

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ласкаво просимо');
    expect(modals.openAuthFor).toHaveBeenCalledWith('/profile');
  });

  it('невідома адреса показує сторінку 404 у тій самій оболонці', () => {
    setup('/nothing-here');

    expect(screen.getByRole('heading', { name: 'Сторінку не знайдено' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });
});

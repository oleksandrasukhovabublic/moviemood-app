import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies, user } from '../../test/fixtures';
import { mockFetch, reply } from '../../test/mockFetch';
import { renderWithContexts } from '../../test/utils';
import HomePage from './HomePage';

const recommendations = movies.map((movie) => ({ ...movie, match: 91 }));

const setup = ({ props = {}, routes = {}, options } = {}) => {
  const fetchMock = mockFetch({ 'GET /movies/recommendations': recommendations, ...routes });
  const handlers = {
    onFavorite: vi.fn(),
    onWatchlist: vi.fn(),
    onOpenMovie: vi.fn(),
    onOpenCatalog: vi.fn(),
    onReload: vi.fn(),
  };
  const utils = renderWithContexts(
    <HomePage
      movies={movies}
      moviesLoading={false}
      moviesError={null}
      isAuthenticated={false}
      favoriteIds={[]}
      watchlistIds={[]}
      language="ua"
      {...handlers}
      {...props}
    />,
    options
  );
  return { ...utils, ...handlers, fetchMock };
};

describe('HomePage', () => {
  it('показує привітання, вибір настрою і популярні фільми', async () => {
    setup();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Ласкаво просимо до MovieMood!'
    );
    expect(
      screen.getByRole('heading', { name: 'Який у тебе сьогодні настрій?' })
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Популярне у спільноті' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Твій особистий кінопростір' })).toBeInTheDocument();
  });

  it('вітає авторизованого користувача за імʼям', async () => {
    setup({ props: { user, isAuthenticated: true } });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('З поверненням, Саша!');
  });

  it('завантажує рекомендації для обраного настрою (за замовчуванням — «Драйв»)', async () => {
    const { fetchMock } = setup();

    await waitFor(() => expect(screen.getAllByText('91% збіг')).toHaveLength(3));
    expect(fetchMock.mock.calls[0][0]).toBe('/api/movies/recommendations?mood=thrilling');
  });

  it('зміна настрою запитує нові рекомендації', async () => {
    const { fetchMock } = setup();
    await waitFor(() => expect(screen.getAllByText('91% збіг')).toHaveLength(3));

    fireEvent.click(screen.getByText('Релакс та спокій'));

    await waitFor(() =>
      expect(fetchMock.mock.calls.map(([url]) => url)).toContain(
        '/api/movies/recommendations?mood=cozy'
      )
    );
  });

  it('поки рекомендації вантажаться, показує індикатор', () => {
    setup({ routes: { 'GET /movies/recommendations': () => new Promise(() => {}) } });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('якщо рекомендацій немає, показує порожній стан', async () => {
    setup({ routes: { 'GET /movies/recommendations': [] } });

    expect(
      await screen.findByText('Для цього настрою поки немає рекомендацій.')
    ).toBeInTheDocument();
  });

  it('«Увесь каталог» і кнопка в шапці відкривають каталог', () => {
    const { onOpenCatalog } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Увесь каталог/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Дивитися каталог' }));

    expect(onOpenCatalog).toHaveBeenCalledTimes(2);
  });

  it('клік по картці відкриває фільм', async () => {
    const { onOpenMovie } = setup({ routes: { 'GET /movies/recommendations': [] } });

    fireEvent.click(screen.getAllByAltText('Постер фільму Паралельні життя')[0]);

    expect(onOpenMovie).toHaveBeenCalledWith(movies[0]);
  });

  it('якщо фільми ще вантажаться, показує індикатор у блоці популярного', () => {
    setup({ props: { movies: [], moviesLoading: true } });
    expect(screen.getAllByRole('status').length).toBeGreaterThan(0);
    expect(screen.getByText('Завантаження…')).toBeInTheDocument();
  });

  it('помилка завантаження фільмів показує повідомлення та кнопку «Спробувати ще раз»', () => {
    const error = Object.assign(new Error('Не вдалося зʼєднатися'), { status: 0 });
    const { onReload } = setup({ props: { movies: [], moviesError: error } });

    expect(screen.getAllByText(/Не вдалося зʼєднатися із сервером/)).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('помилка рекомендацій не ламає сторінку', async () => {
    setup({ routes: { 'GET /movies/recommendations': reply(500, { message: 'Збій' }) } });

    expect(
      await screen.findByText('Для цього настрою поки немає рекомендацій.')
    ).toBeInTheDocument();
  });
});

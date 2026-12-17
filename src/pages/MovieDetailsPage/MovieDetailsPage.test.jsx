import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Link, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies } from '../../test/fixtures';
import { mockFetch, reply } from '../../test/mockFetch';
import { renderWithContexts } from '../../test/utils';
import MovieDetailsPage from './MovieDetailsPage';

const setup = ({ props = {}, routes = {}, route = '/movie/1', extraRoutes } = {}) => {
  const fetchMock = mockFetch({ 'GET /movies/1': movies[0], ...routes });
  const handlers = {
    onFavorite: vi.fn(),
    onWatchlist: vi.fn(),
    onRequireAuth: vi.fn(),
    onAddToCollection: vi.fn().mockResolvedValue(true),
    onCreateCollection: vi.fn().mockResolvedValue({}),
  };
  const utils = renderWithContexts(
    <Routes>
      <Route
        path="/movie/:movieId"
        element={
          <MovieDetailsPage
            isAuthenticated={false}
            favoriteIds={[]}
            watchlistIds={[]}
            collections={collections}
            language="ua"
            {...handlers}
            {...props}
          />
        }
      />
      <Route path="/catalog" element={extraRoutes ?? <p>Сторінка каталогу</p>} />
    </Routes>,
    { route }
  );
  return { ...utils, ...handlers, fetchMock };
};

const waitForMovie = () => screen.findByRole('heading', { level: 1, name: 'Паралельні життя' });

describe('MovieDetailsPage', () => {
  it('поки фільм вантажиться, показує індикатор', () => {
    setup({ routes: { 'GET /movies/1': () => new Promise(() => {}) } });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('показує фільм: шапку, платформи, опис і акторський склад', async () => {
    setup();

    expect(await waitForMovie()).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Доступно на платформах' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Історія, що затягує' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Акторський склад' })).toBeInTheDocument();
    expect(screen.getByText('Zendaya')).toBeInTheDocument();
  });

  it('для неіснуючого фільму показує сторінку 404', async () => {
    setup({
      route: '/movie/99',
      routes: { 'GET /movies/99': reply(404, { message: 'Фільм не знайдено' }) },
    });

    expect(
      await screen.findByRole('heading', { name: 'Сторінку не знайдено' })
    ).toBeInTheDocument();
  });

  it('при помилці сервера показує повідомлення з повтором', async () => {
    const { fetchMock } = setup({ routes: { 'GET /movies/1': reply(500, { message: 'Збій' }) } });

    expect(await screen.findByText('Щось пішло не так. Спробуй ще раз.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it('кнопки «Вподобати» і «В список» викликають обробники з фільмом', async () => {
    const { onFavorite, onWatchlist } = setup();
    await waitForMovie();

    fireEvent.click(screen.getByRole('button', { name: /Вподобати/ }));
    fireEvent.click(screen.getByRole('button', { name: /В список/ }));

    expect(onFavorite).toHaveBeenCalledWith(movies[0]);
    expect(onWatchlist).toHaveBeenCalledWith(movies[0]);
  });

  it('відображає, що фільм уже в улюблених', async () => {
    setup({ props: { favoriteIds: [1] } });
    await waitForMovie();

    expect(screen.getByRole('button', { name: /Вподобати/, pressed: true })).toBeInTheDocument();
  });

  it('відкриває і закриває вікно трейлера', async () => {
    setup();
    await waitForMovie();

    fireEvent.click(screen.getByRole('button', { name: /Дивитися трейлер/ }));
    expect(screen.getByRole('heading', { name: 'Офіційний трейлер' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(screen.queryByRole('heading', { name: 'Офіційний трейлер' })).not.toBeInTheDocument();
  });

  it('гість при спробі додати в добірку бачить запит на вхід', async () => {
    const { onRequireAuth } = setup();
    await waitForMovie();

    fireEvent.click(screen.getByRole('button', { name: /До добірки/ }));

    expect(onRequireAuth).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('авторизований користувач додає фільм у добірку', async () => {
    const { onAddToCollection } = setup({ props: { isAuthenticated: true } });
    await waitForMovie();

    fireEvent.click(screen.getByRole('button', { name: /До добірки/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Затишна осінь/));

    await waitFor(() => expect(onAddToCollection).toHaveBeenCalledWith('c2', movies[0]));
  });

  it('із вікна добірок можна створити нову добірку', async () => {
    const { onCreateCollection } = setup({ props: { isAuthenticated: true } });
    await waitForMovie();
    fireEvent.click(screen.getByRole('button', { name: /До добірки/ }));

    fireEvent.click(screen.getByRole('button', { name: /Нова добірка/ }));
    fireEvent.change(screen.getByLabelText('НАЗВА ДОБІРКИ'), { target: { value: 'Улюблене' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Нова добірка' }).at(-1));

    await waitFor(() => expect(onCreateCollection).toHaveBeenCalledWith('Улюблене'));
  });

  it('«Назад» на прямому відкритті переходить у каталог', async () => {
    setup();
    await waitForMovie();

    fireEvent.click(screen.getByRole('button', { name: /Назад/ }));

    expect(screen.getByText('Сторінка каталогу')).toBeInTheDocument();
  });

  it('«Назад» після переходу повертає на попередню сторінку', async () => {
    mockFetch({ 'GET /movies/1': movies[0] });
    renderWithContexts(
      <Routes>
        <Route path="/start" element={<Link to="/movie/1">Відкрити фільм</Link>} />
        <Route
          path="/movie/:movieId"
          element={
            <MovieDetailsPage
              isAuthenticated={false}
              favoriteIds={[]}
              watchlistIds={[]}
              collections={[]}
              language="ua"
              onFavorite={() => {}}
              onWatchlist={() => {}}
              onRequireAuth={() => {}}
              onAddToCollection={() => {}}
              onCreateCollection={() => {}}
            />
          }
        />
      </Routes>,
      { route: '/start' }
    );

    fireEvent.click(screen.getByRole('link', { name: 'Відкрити фільм' }));
    await waitForMovie();
    fireEvent.click(screen.getByRole('button', { name: /Назад/ }));

    expect(screen.getByRole('link', { name: 'Відкрити фільм' })).toBeInTheDocument();
  });
});

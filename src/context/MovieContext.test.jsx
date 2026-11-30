import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useMovieContext } from '../hooks/useMovieContext';
import { collections, movies } from '../test/fixtures';
import { mockFetch, reply } from '../test/mockFetch';
import { makeAuth, makeAuthenticated, makeModals } from '../test/utils';
import { AuthContext, ModalContext, ToastContext } from './contexts';
import { LanguageProvider } from './LanguageContext';
import { MovieProvider } from './MovieContext';

function Probe() {
  const ctx = useMovieContext();
  const run = (action) => () => action().catch(() => {});
  return (
    <div>
      <span data-testid="movies">{ctx.movies.length}</span>
      <span data-testid="favorites">{ctx.favoriteIds.join(',')}</span>
      <span data-testid="watchlist">{ctx.watchlistIds.join(',')}</span>
      <span data-testid="watched">{ctx.watchedIds.join(',')}</span>
      <span data-testid="collections">{ctx.collections.map((c) => c.id).join(',')}</span>
      <span data-testid="search">{ctx.search}</span>
      <span data-testid="result" />
      <button onClick={() => ctx.setSearch('dune')}>search</button>
      <button onClick={() => ctx.toggleFavorite(movies[0])}>fav</button>
      <button onClick={() => ctx.toggleWatchlist(movies[0])}>watchlist</button>
      <button onClick={() => ctx.toggleWatched(movies[0])}>watched</button>
      <button onClick={run(() => ctx.createCollection('Нова'))}>create</button>
      <button
        onClick={async () => {
          document.querySelector('[data-testid=result]').textContent = String(
            await ctx.deleteCollection(collections[0])
          );
        }}
      >
        delete
      </button>
      <button
        onClick={async () => {
          document.querySelector('[data-testid=result]').textContent = String(
            await ctx.addToCollection('c2', movies[2])
          );
        }}
      >
        add
      </button>
      <button onClick={run(() => ctx.removeFromCollection('c1', movies[0]))}>remove</button>
    </div>
  );
}

function setup({ auth = makeAuthenticated(), routes = {} } = {}) {
  const toast = { showToast: vi.fn() };
  const modals = makeModals();
  const fetchMock = mockFetch({
    'GET /movies': movies,
    'GET /favorites': [2],
    'GET /watchlist': [3],
    'GET /watched': [],
    'GET /collections': collections,
    ...routes,
  });

  render(
    <LanguageProvider>
      <ToastContext.Provider value={toast}>
        <AuthContext.Provider value={auth}>
          <ModalContext.Provider value={modals}>
            <MovieProvider>
              <Probe />
            </MovieProvider>
          </ModalContext.Provider>
        </AuthContext.Provider>
      </ToastContext.Provider>
    </LanguageProvider>
  );

  return { toast, modals, fetchMock };
}

describe('MovieProvider', () => {
  it('завантажує фільми, списки та добірки авторизованого користувача', async () => {
    setup();

    await waitFor(() => expect(screen.getByTestId('movies')).toHaveTextContent('3'));
    await waitFor(() => expect(screen.getByTestId('favorites')).toHaveTextContent('2'));
    expect(screen.getByTestId('watchlist')).toHaveTextContent('3');
    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2'));
  });

  it('для гостя завантажує лише фільми', async () => {
    const { fetchMock } = setup({ auth: makeAuth() });

    await waitFor(() => expect(screen.getByTestId('movies')).toHaveTextContent('3'));
    const urls = fetchMock.mock.calls.map(([url]) => url);
    expect(urls).toEqual(['/api/movies']);
  });

  it('зберігає пошуковий запит', () => {
    setup({ auth: makeAuth() });

    fireEvent.click(screen.getByText('search'));

    expect(screen.getByTestId('search')).toHaveTextContent('dune');
  });

  it('гість при спробі додати в улюблене бачить підказку і вікно входу', async () => {
    const { toast, modals, fetchMock } = setup({ auth: makeAuth() });

    fireEvent.click(screen.getByText('fav'));

    await waitFor(() => expect(modals.openAuth).toHaveBeenCalledTimes(1));
    expect(toast.showToast).toHaveBeenCalledWith('Увійди, щоб користуватися цією функцією');
    expect(fetchMock.mock.calls.some(([, init]) => init.method === 'POST')).toBe(false);
  });

  it('toggleFavorite додає фільм і показує повідомлення про успіх', async () => {
    const { toast } = setup({ routes: { 'POST /favorites/1': [2, 1] } });
    await waitFor(() => expect(screen.getByTestId('favorites')).toHaveTextContent('2'));

    fireEvent.click(screen.getByText('fav'));

    await waitFor(() =>
      expect(toast.showToast).toHaveBeenCalledWith('Додано до улюблених', 'success')
    );
    expect(screen.getByTestId('favorites')).toHaveTextContent('2,1');
  });

  it('toggleWatchlist додає фільм у заплановані', async () => {
    const { toast } = setup({ routes: { 'POST /watchlist/1': [3, 1] } });
    await waitFor(() => expect(screen.getByTestId('watchlist')).toHaveTextContent('3'));

    fireEvent.click(screen.getByText('watchlist'));

    await waitFor(() =>
      expect(toast.showToast).toHaveBeenCalledWith('Додано до запланованих', 'success')
    );
    expect(screen.getByTestId('watchlist')).toHaveTextContent('3,1');
  });

  it('toggleWatched позначає фільм переглянутим', async () => {
    setup({ routes: { 'POST /watched/1': [1] } });
    await waitFor(() => expect(screen.getByTestId('movies')).toHaveTextContent('3'));

    fireEvent.click(screen.getByText('watched'));

    await waitFor(() => expect(screen.getByTestId('watched')).toHaveTextContent('1'));
  });

  it('помилку сервера показує повідомленням і відкочує список', async () => {
    const { toast } = setup({
      routes: { 'POST /favorites/1': reply(500, { message: 'Збій сервера' }) },
    });
    await waitFor(() => expect(screen.getByTestId('favorites')).toHaveTextContent('2'));

    fireEvent.click(screen.getByText('fav'));

    await waitFor(() => expect(toast.showToast).toHaveBeenCalledWith('Збій сервера', 'error'));
    expect(screen.getByTestId('favorites').textContent).toBe('2');
  });

  it('createCollection додає добірку і повідомляє про це', async () => {
    const { toast } = setup({
      routes: { 'POST /collections': ({ body }) => ({ id: 'c9', title: body.title, ids: [] }) },
    });
    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2'));

    fireEvent.click(screen.getByText('create'));

    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2,c9'));
    expect(toast.showToast).toHaveBeenCalledWith('Добірку «Нова» створено', 'success');
  });

  it('deleteCollection повертає true і прибирає добірку', async () => {
    const { toast } = setup({ routes: { 'DELETE /collections/c1': reply(204) } });
    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2'));

    fireEvent.click(screen.getByText('delete'));

    await waitFor(() => expect(screen.getByTestId('result')).toHaveTextContent('true'));
    expect(screen.getByTestId('collections').textContent).toBe('c2');
    expect(toast.showToast).toHaveBeenCalledWith('Добірку видалено', 'success');
  });

  it('deleteCollection повертає false, якщо сервер повернув помилку', async () => {
    setup({ routes: { 'DELETE /collections/c1': reply(500, { message: 'Збій' }) } });
    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2'));

    fireEvent.click(screen.getByText('delete'));

    await waitFor(() => expect(screen.getByTestId('result')).toHaveTextContent('false'));
  });

  it('addToCollection додає фільм у добірку', async () => {
    const { toast } = setup({
      routes: { 'POST /collections/c2/movies': { id: 'c2', title: 'Затишна осінь', ids: [3] } },
    });
    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2'));

    fireEvent.click(screen.getByText('add'));

    await waitFor(() => expect(screen.getByTestId('result')).toHaveTextContent('true'));
    expect(toast.showToast).toHaveBeenCalledWith('Фільм додано до добірки', 'success');
  });

  it('addToCollection для гостя повертає false і відкриває вікно входу', async () => {
    const { modals } = setup({ auth: makeAuth() });

    fireEvent.click(screen.getByText('add'));

    await waitFor(() => expect(screen.getByTestId('result')).toHaveTextContent('false'));
    expect(modals.openAuth).toHaveBeenCalled();
  });

  it('removeFromCollection прибирає фільм із добірки', async () => {
    const { toast } = setup({
      routes: { 'DELETE /collections/c1/movies/1': { id: 'c1', title: 'Вечір хорорів', ids: [2] } },
    });
    await waitFor(() => expect(screen.getByTestId('collections')).toHaveTextContent('c1,c2'));

    fireEvent.click(screen.getByText('remove'));

    await waitFor(() =>
      expect(toast.showToast).toHaveBeenCalledWith('Фільм прибрано з добірки', 'success')
    );
  });
});

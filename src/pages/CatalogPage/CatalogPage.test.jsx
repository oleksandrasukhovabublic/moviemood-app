import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies } from '../../test/fixtures';
import { mockFetch, reply } from '../../test/mockFetch';
import { renderWithContexts } from '../../test/utils';
import CatalogPage from './CatalogPage';

const setup = ({ props = {}, routes = {} } = {}) => {
  const fetchMock = mockFetch({ 'GET /movies': movies, ...routes });
  const handlers = {
    onFavorite: vi.fn(),
    onWatchlist: vi.fn(),
    onOpenMovie: vi.fn(),
    onRequireAuth: vi.fn(),
    onAddToCollection: vi.fn().mockResolvedValue(true),
    onCreateCollection: vi.fn().mockResolvedValue({}),
  };
  const utils = renderWithContexts(
    <CatalogPage
      search=""
      isAuthenticated={false}
      favoriteIds={[]}
      watchlistIds={[]}
      collections={collections}
      language="ua"
      {...handlers}
      {...props}
    />
  );
  return { ...utils, ...handlers, fetchMock };
};

describe('CatalogPage', () => {
  it('показує заголовок, панель фільтрів і завантажені фільми', async () => {
    setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Каталог фільмів' })).toBeInTheDocument();
    expect(screen.getByLabelText('ЖАНР')).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));
  });

  it('поки йде завантаження, показує індикатор', () => {
    setup({ routes: { 'GET /movies': () => new Promise(() => {}) } });
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('передає пошуковий запит на сервер', async () => {
    const { fetchMock } = setup({ props: { search: 'dune' } });

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0][0]).toContain('search=dune');
  });

  it('зміна фільтра перезавантажує каталог із новими параметрами', async () => {
    const { fetchMock } = setup();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));

    fireEvent.change(screen.getByLabelText('ЖАНР'), { target: { value: 'Drama' } });

    await waitFor(() => expect(fetchMock.mock.calls.at(-1)[0]).toContain('genre=Drama'), {
      timeout: 2000,
    });
  });

  it('якщо фільмів немає, показує порожній стан', async () => {
    setup({ routes: { 'GET /movies': [] } });

    expect(await screen.findByText('Нічого не знайдено')).toBeInTheDocument();
  });

  it('помилка сервера показує повідомлення і кнопку повтору', async () => {
    const { fetchMock } = setup({
      routes: { 'GET /movies': reply(500, { message: 'Збій сервера' }) },
    });

    expect(await screen.findByText('Не вдалося завантажити каталог')).toBeInTheDocument();
    expect(screen.getByText('Збій сервера')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it('клік по картці відкриває фільм', async () => {
    const { onOpenMovie } = setup();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));

    fireEvent.click(screen.getByAltText('Постер фільму Сонячні години'));

    expect(onOpenMovie).toHaveBeenCalledWith(movies[2]);
  });

  it('гість при спробі додати в добірку бачить запит на вхід', async () => {
    const { onRequireAuth } = setup();
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));

    fireEvent.click(screen.getAllByRole('button', { name: /До добірки/ })[0]);

    expect(onRequireAuth).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('heading', { name: 'Додати фільм' })).not.toBeInTheDocument();
  });

  it('авторизований користувач додає фільм у добірку через бокову панель', async () => {
    const { onAddToCollection } = setup({ props: { isAuthenticated: true } });
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));

    fireEvent.click(screen.getAllByRole('button', { name: /До добірки/ })[0]);
    expect(screen.getByRole('heading', { name: 'Додати фільм' })).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Затишна осінь/));

    await waitFor(() => expect(onAddToCollection).toHaveBeenCalledWith('c2', movies[0]));
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Додати фільм' })).not.toBeInTheDocument()
    );
  });

  it('із бокової панелі можна створити нову добірку', async () => {
    const { onCreateCollection } = setup({ props: { isAuthenticated: true } });
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(3));
    fireEvent.click(screen.getAllByRole('button', { name: /До добірки/ })[0]);

    fireEvent.click(screen.getByRole('button', { name: /Нова добірка/ }));
    fireEvent.change(screen.getByLabelText('НАЗВА ДОБІРКИ'), { target: { value: 'Нова' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Нова добірка' }).at(-1));

    await waitFor(() => expect(onCreateCollection).toHaveBeenCalledWith('Нова'));
  });
});

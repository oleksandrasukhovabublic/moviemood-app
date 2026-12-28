import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies } from '../../../test/fixtures';
import { renderWithRouter } from '../../../test/utils';
import CollectionsTab from './CollectionsTab';

const setup = (props = {}, options) => {
  const handlers = {
    onSelectCollection: vi.fn(),
    onCreateCollection: vi.fn().mockResolvedValue({}),
    onDeleteCollection: vi.fn().mockResolvedValue(true),
    onRemoveFromCollection: vi.fn(),
  };
  renderWithRouter(
    <CollectionsTab
      collections={collections}
      movies={movies}
      selectedCollection={null}
      language="ua"
      favoriteIds={[]}
      watchlistIds={[]}
      onFavorite={() => {}}
      onWatchlist={() => {}}
      onOpenMovie={() => {}}
      {...handlers}
      {...props}
    />,
    options
  );
  return handlers;
};

describe('CollectionsTab: список добірок', () => {
  it('показує заголовок і картки добірок', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Мої добірки' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Вечір хорорів' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Затишна осінь' })).toBeInTheDocument();
  });

  it('клік по картці відкриває добірку', () => {
    const { onSelectCollection } = setup();

    fireEvent.click(screen.getByRole('heading', { name: 'Затишна осінь' }));

    expect(onSelectCollection).toHaveBeenCalledWith('c2');
  });

  it('без добірок показує порожній стан', () => {
    setup({ collections: [] });

    expect(screen.getByText('У тебе ще немає добірок')).toBeInTheDocument();
    expect(
      screen.getByText('Створи першу — і додавай до неї фільми з каталогу.')
    ).toBeInTheDocument();
  });

  it('«Нова добірка» відкриває вікно створення і створює добірку', async () => {
    const { onCreateCollection } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Нова добірка/ }));
    fireEvent.change(screen.getByLabelText('НАЗВА ДОБІРКИ'), { target: { value: 'Вихідні' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Нова добірка' }).at(-1));

    await waitFor(() => expect(onCreateCollection).toHaveBeenCalledWith('Вихідні'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('вікно створення можна скасувати', () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: /Нова добірка/ }));

    fireEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('CollectionsTab: відкрита добірка', () => {
  const selected = collections[0];

  it('показує назву і фільми з добірки', () => {
    setup({ selectedCollection: selected });

    expect(screen.getByRole('heading', { name: 'Вечір хорорів' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('«Назад» повертає до списку', () => {
    const { onSelectCollection } = setup({ selectedCollection: selected });

    fireEvent.click(screen.getByRole('button', { name: /Назад до добірок/ }));

    expect(onSelectCollection).toHaveBeenCalledWith(null);
  });

  it('видаляє добірку після підтвердження і повертається до списку', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const { onDeleteCollection, onSelectCollection } = setup({ selectedCollection: selected });

    fireEvent.click(screen.getByRole('button', { name: 'Видалити' }));

    expect(window.confirm).toHaveBeenCalledWith('Видалити добірку «Вечір хорорів»?');
    await waitFor(() => expect(onSelectCollection).toHaveBeenCalledWith(null));
    expect(onDeleteCollection).toHaveBeenCalledWith(selected);
  });

  it('якщо користувач не підтвердив, добірка не видаляється', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const { onDeleteCollection } = setup({ selectedCollection: selected });

    fireEvent.click(screen.getByRole('button', { name: 'Видалити' }));

    expect(onDeleteCollection).not.toHaveBeenCalled();
  });

  it('якщо сервер не видалив добірку, лишається на ній', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const onDeleteCollection = vi.fn().mockResolvedValue(false);
    const { onSelectCollection } = setup({ selectedCollection: selected, onDeleteCollection });

    fireEvent.click(screen.getByRole('button', { name: 'Видалити' }));

    await waitFor(() => expect(onDeleteCollection).toHaveBeenCalled());
    expect(onSelectCollection).not.toHaveBeenCalled();
  });

  it('кнопка «Прибрати» видаляє фільм із добірки', () => {
    const { onRemoveFromCollection } = setup({ selectedCollection: selected });

    fireEvent.click(screen.getAllByRole('button', { name: /Прибрати/ })[0]);

    expect(onRemoveFromCollection).toHaveBeenCalledWith('c1', movies[0]);
  });

  it('порожня добірка показує відповідне повідомлення', () => {
    setup({ selectedCollection: collections[1] });
    expect(screen.getByText('У цій добірці ще немає фільмів')).toBeInTheDocument();
  });

  it('англійською використовує англійські підписи', () => {
    setup({ selectedCollection: selected, language: 'en' });
    expect(screen.getByRole('button', { name: /Back to collections/ })).toBeInTheDocument();
  });
});

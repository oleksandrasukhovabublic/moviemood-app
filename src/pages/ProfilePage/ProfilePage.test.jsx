import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../context/LanguageContext';
import { collections, movies, user } from '../../test/fixtures';
import ProfilePage from './ProfilePage';

const setup = (props = {}) => {
  const handlers = {
    onFavorite: vi.fn(),
    onWatchlist: vi.fn(),
    onToggleWatched: vi.fn(),
    onOpenMovie: vi.fn(),
    onEdit: vi.fn(),
    onLogout: vi.fn(),
    onCreateCollection: vi.fn().mockResolvedValue({}),
    onDeleteCollection: vi.fn().mockResolvedValue(true),
    onRemoveFromCollection: vi.fn(),
  };
  const utils = render(
    <MemoryRouter>
      <LanguageProvider>
        <ProfilePage
          movies={movies}
          favoriteIds={[1]}
          watchlistIds={[2, 3]}
          watchedIds={[3]}
          collections={collections}
          profile={user}
          language="ua"
          {...handlers}
          {...props}
        />
      </LanguageProvider>
    </MemoryRouter>
  );
  return { ...utils, ...handlers };
};

describe('ProfilePage', () => {
  it('показує шапку профілю та лічильники на вкладках', () => {
    setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Саша Коваль' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Улюблені/ })).toHaveTextContent('1');
    expect(screen.getByRole('tab', { name: /Заплановані/ })).toHaveTextContent('2');
    expect(screen.getByRole('tab', { name: /Добірки/ })).toHaveTextContent('2');
  });

  it('за замовчуванням відкрита вкладка улюблених із відфільтрованими фільмами', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Улюблені фільми' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Паралельні життя' })).toBeInTheDocument();
  });

  it('вкладка «Заплановані» показує фільми зі списку та прапорці «Переглянуто»', () => {
    const { onToggleWatched } = setup();

    fireEvent.click(screen.getByRole('tab', { name: /Заплановані/ }));

    expect(screen.getByRole('heading', { name: 'Заплановані' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    const boxes = screen.getAllByRole('checkbox');
    expect(boxes[1]).toBeChecked();

    fireEvent.click(boxes[0]);
    expect(onToggleWatched).toHaveBeenCalledWith(movies[1]);
  });

  it('вкладка «Добірки» показує добірки, а клік відкриває вибрану', () => {
    setup();

    fireEvent.click(screen.getByRole('tab', { name: /Добірки/ }));
    expect(screen.getByRole('heading', { name: 'Мої добірки' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('heading', { name: 'Вечір хорорів' }));
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Назад до добірок/ })).toBeInTheDocument();
  });

  it('перемикання вкладки закриває відкриту добірку', () => {
    setup();
    fireEvent.click(screen.getByRole('tab', { name: /Добірки/ }));
    fireEvent.click(screen.getByRole('heading', { name: 'Вечір хорорів' }));

    fireEvent.click(screen.getByRole('tab', { name: /Улюблені/ }));
    fireEvent.click(screen.getByRole('tab', { name: /Добірки/ }));

    expect(screen.getByRole('heading', { name: 'Мої добірки' })).toBeInTheDocument();
  });

  it('кнопки «Редагувати» та «Вийти» викликають обробники', () => {
    const { onEdit, onLogout } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    fireEvent.click(screen.getByRole('button', { name: 'Вийти' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('без профілю нічого не показує', () => {
    const { container } = setup({ profile: null });
    expect(container).toBeEmptyDOMElement();
  });
});

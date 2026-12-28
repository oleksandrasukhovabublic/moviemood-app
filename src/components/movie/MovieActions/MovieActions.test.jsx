import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MovieActions from './MovieActions';

const setup = (props = {}) => {
  const handlers = {
    onTrailer: vi.fn(),
    onFavorite: vi.fn(),
    onWatchlist: vi.fn(),
    onCollection: vi.fn(),
  };
  render(
    <MovieActions
      isFavorite={false}
      isWatchlisted={false}
      language="ua"
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

describe('MovieActions', () => {
  it('кожна кнопка викликає свій обробник', () => {
    const handlers = setup();

    fireEvent.click(screen.getByRole('button', { name: /Дивитися трейлер/ }));
    fireEvent.click(screen.getByRole('button', { name: /Вподобати/ }));
    fireEvent.click(screen.getByRole('button', { name: /В список/ }));
    fireEvent.click(screen.getByRole('button', { name: /До добірки/ }));

    expect(handlers.onTrailer).toHaveBeenCalledTimes(1);
    expect(handlers.onFavorite).toHaveBeenCalledTimes(1);
    expect(handlers.onWatchlist).toHaveBeenCalledTimes(1);
    expect(handlers.onCollection).toHaveBeenCalledTimes(1);
  });

  it('відображає стан вподобаного та запланованого через aria-pressed', () => {
    setup({ isFavorite: true, isWatchlisted: false });

    expect(screen.getByRole('button', { name: /Вподобати/, pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /В список/, pressed: false })).toBeInTheDocument();
  });

  it('підтримує англійську мову', () => {
    setup({ language: 'en' });

    expect(screen.getByRole('button', { name: /Watch trailer/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Collection/ })).toBeInTheDocument();
  });
});

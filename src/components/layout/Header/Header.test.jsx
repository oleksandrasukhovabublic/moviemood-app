import { fireEvent, screen } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import {
  makeAuth,
  makeAuthenticated,
  makeMovieContext,
  renderWithContexts,
} from '../../../test/utils';
import Header from './Header';

function Where() {
  return <span data-testid="path">{useLocation().pathname}</span>;
}

const setup = ({ theme = 'dark', route = '/', ...options } = {}) => {
  const onToggleTheme = vi.fn();
  const onLogout = vi.fn();
  const utils = renderWithContexts(
    <>
      <Header theme={theme} onToggleTheme={onToggleTheme} onLogout={onLogout} />
      <Where />
    </>,
    { route, ...options }
  );
  return { ...utils, onToggleTheme, onLogout };
};

describe('Header', () => {
  it('показує бренд, меню, пошук і перемикач мови', () => {
    setup();

    expect(screen.getByRole('link', { name: 'MovieMood' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Пошук фільмів')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument();
  });

  it('гість бачить кнопку «Увійти», яка відкриває вікно входу', () => {
    const { modals } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Увійти' }));

    expect(modals.openAuth).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Меню користувача' })).not.toBeInTheDocument();
  });

  it('авторизований користувач бачить меню користувача замість кнопки входу', () => {
    setup({ auth: makeAuthenticated() });

    expect(screen.getByRole('button', { name: 'Меню користувача' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Увійти' })).not.toBeInTheDocument();
  });

  it('пункт «Профіль» у меню переходить на /profile', () => {
    setup({ auth: makeAuthenticated() });

    fireEvent.click(screen.getByRole('button', { name: 'Меню користувача' }));
    fireEvent.click(screen.getByRole('button', { name: /Профіль/ }));

    expect(screen.getByTestId('path')).toHaveTextContent('/profile');
  });

  it('«Вийти» у меню викликає onLogout', () => {
    const { onLogout } = setup({ auth: makeAuthenticated() });

    fireEvent.click(screen.getByRole('button', { name: 'Меню користувача' }));
    fireEvent.click(screen.getByRole('button', { name: /Вийти/ }));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('пошук показує поточний запит і передає введений текст у setSearch', () => {
    const movie = makeMovieContext({ search: 'dune' });
    setup({ movie });

    const input = screen.getByPlaceholderText('Пошук фільмів');
    expect(input).toHaveValue('dune');

    fireEvent.change(input, { target: { value: 'matrix' } });
    expect(movie.setSearch).toHaveBeenCalledWith('matrix');
  });

  it('фокус на пошуку відкриває каталог, якщо користувач на іншій сторінці', () => {
    setup({ route: '/' });

    fireEvent.focus(screen.getByPlaceholderText('Пошук фільмів'));

    expect(screen.getByTestId('path')).toHaveTextContent('/catalog');
  });

  it('якщо каталог уже відкритий, фокус нікуди не переходить', () => {
    setup({ route: '/catalog' });

    fireEvent.focus(screen.getByPlaceholderText('Пошук фільмів'));

    expect(screen.getByTestId('path')).toHaveTextContent('/catalog');
  });

  it('кнопка теми має підпис залежно від поточної теми і викликає onToggleTheme', () => {
    const { onToggleTheme, unmount } = setup({ theme: 'dark' });

    fireEvent.click(screen.getByRole('button', { name: 'Увімкнути світлу тему' }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
    unmount();

    setup({ theme: 'light' });
    expect(screen.getByRole('button', { name: 'Увімкнути темну тему' })).toBeInTheDocument();
  });

  it('перемикач мови змінює інтерфейс на англійську', () => {
    setup({ auth: makeAuth() });

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByPlaceholderText('Search movies')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });
});

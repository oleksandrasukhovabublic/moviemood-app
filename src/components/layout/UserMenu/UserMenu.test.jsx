import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { user } from '../../../test/fixtures';
import { renderWithRouter } from '../../../test/utils';
import UserMenu from './UserMenu';

const setup = (props = {}, options) => {
  const handlers = { onProfile: vi.fn(), onLogout: vi.fn() };
  const utils = renderWithRouter(<UserMenu user={user} {...handlers} {...props} />, options);
  return { ...handlers, ...utils };
};
const toggle = () => fireEvent.click(screen.getByRole('button', { name: 'Меню користувача' }));

describe('UserMenu', () => {
  it('спочатку меню закрите, а на кнопці видно ініціали', () => {
    setup();

    const button = screen.getByRole('button', { name: 'Меню користувача' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveTextContent('СК');
    expect(screen.queryByText('Вийти', { exact: false })).not.toBeInTheDocument();
  });

  it('по кліку відкриває меню з імʼям і нікнеймом', () => {
    setup();

    toggle();

    expect(screen.getByRole('button', { name: 'Меню користувача' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByText('Саша Коваль')).toBeInTheDocument();
    expect(screen.getByText('@sasha.movies')).toBeInTheDocument();
  });

  it('повторний клік закриває меню', () => {
    setup();

    toggle();
    toggle();

    expect(screen.queryByText('@sasha.movies')).not.toBeInTheDocument();
  });

  it('«Профіль» викликає onProfile і закриває меню', () => {
    const { onProfile } = setup();
    toggle();

    fireEvent.click(screen.getByRole('button', { name: /Профіль/ }));

    expect(onProfile).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('@sasha.movies')).not.toBeInTheDocument();
  });

  it('«Вийти» викликає onLogout і закриває меню', () => {
    const { onLogout } = setup();
    toggle();

    fireEvent.click(screen.getByRole('button', { name: /Вийти/ }));

    expect(onLogout).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('@sasha.movies')).not.toBeInTheDocument();
  });

  it('клік поза меню закриває його, а клік усередині — ні', () => {
    setup();
    toggle();

    fireEvent.mouseDown(screen.getByText('Саша Коваль'));
    expect(screen.getByText('@sasha.movies')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByText('@sasha.movies')).not.toBeInTheDocument();
  });

  it('якщо є аватар, показує зображення замість ініціалів', () => {
    const { container } = setup({ user: { ...user, avatar: 'data:image/png;base64,AAA' } });

    expect(container.querySelector('img')).toHaveAttribute('src', 'data:image/png;base64,AAA');
    expect(screen.getByRole('button', { name: 'Меню користувача' })).not.toHaveTextContent('СК');
  });

  it('англійською використовує англійські підписи', () => {
    setup({}, { language: 'en' });
    fireEvent.click(screen.getByRole('button', { name: 'User menu' }));

    expect(screen.getByRole('button', { name: /Log out/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Profile/ })).toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { user } from '../../../test/fixtures';
import ProfileHeader from './ProfileHeader';

const stats = { favorites: 4, watchlist: 2, collections: 3 };

const setup = (props = {}) => {
  const handlers = { onEdit: vi.fn(), onLogout: vi.fn() };
  const utils = render(
    <ProfileHeader profile={user} stats={stats} language="ua" {...handlers} {...props} />
  );
  return { ...handlers, ...utils };
};

describe('ProfileHeader', () => {
  it('показує імʼя, нікнейм, біо та ініціали', () => {
    const { container } = setup();

    expect(screen.getByRole('heading', { level: 1, name: 'Саша Коваль' })).toBeInTheDocument();
    expect(screen.getByText('@sasha.movies · Люблю кіно')).toBeInTheDocument();
    expect(container).toHaveTextContent('СК');
  });

  it('показує статистику', () => {
    setup();

    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('Вподобано')).toBeInTheDocument();
  });

  it('кнопки «Редагувати» та «Вийти» викликають обробники', () => {
    const { onEdit, onLogout } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));
    fireEvent.click(screen.getByRole('button', { name: 'Вийти' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('англійською використовує англійські підписи', () => {
    setup({ language: 'en' });

    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  });
});

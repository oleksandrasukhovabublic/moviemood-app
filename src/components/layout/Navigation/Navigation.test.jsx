import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../../../test/utils';
import Navigation from './Navigation';

describe('Navigation', () => {
  it('містить три пункти меню з правильними адресами', () => {
    renderWithRouter(<Navigation language="ua" />);

    expect(screen.getByRole('navigation', { name: 'Головна навігація' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Головна' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Каталог' })).toHaveAttribute('href', '/catalog');
    expect(screen.getByRole('link', { name: 'Профіль' })).toHaveAttribute('href', '/profile');
  });

  it('підсвічує активну сторінку через aria-current', () => {
    renderWithRouter(<Navigation language="ua" />, { route: '/catalog' });

    expect(screen.getByRole('link', { name: 'Каталог' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Головна' })).not.toHaveAttribute('aria-current');
  });

  it('«Головна» активна лише на адресі «/»', () => {
    renderWithRouter(<Navigation language="ua" />, { route: '/' });

    expect(screen.getByRole('link', { name: 'Головна' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Каталог' })).not.toHaveAttribute('aria-current');
  });

  it('підтримує англійську мову', () => {
    renderWithRouter(<Navigation language="en" />);

    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Catalog' })).toBeInTheDocument();
  });
});

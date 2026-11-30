import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../../../test/utils';
import Footer from './Footer';

describe('Footer', () => {
  it('показує бренд, слоган і посилання на сторінки', () => {
    renderWithRouter(<Footer />);

    expect(screen.getByText('MovieMood')).toBeInTheDocument();
    expect(screen.getByText('Фільми під твій настрій')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Головна' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Каталог' })).toHaveAttribute('href', '/catalog');
    expect(screen.getByRole('link', { name: 'Профіль' })).toHaveAttribute('href', '/profile');
  });

  it('показує поточний рік', () => {
    renderWithRouter(<Footer />);
    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument();
  });

  it('англійською використовує англійські підписи', () => {
    renderWithRouter(<Footer />, { language: 'en' });

    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Links' })).toBeInTheDocument();
  });
});

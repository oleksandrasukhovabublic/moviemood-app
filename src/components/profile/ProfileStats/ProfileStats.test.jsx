import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProfileStats from './ProfileStats';

describe('ProfileStats', () => {
  it('показує три лічильники з підписами', () => {
    render(<ProfileStats favorites={5} watchlist={3} collections={2} language="ua" />);

    expect(screen.getByText('5').nextSibling).toHaveTextContent('Вподобано');
    expect(screen.getByText('3').nextSibling).toHaveTextContent('У списку');
    expect(screen.getByText('2').nextSibling).toHaveTextContent('Добірок');
  });

  it('англійською використовує англійські підписи', () => {
    render(<ProfileStats favorites={0} watchlist={0} collections={0} language="en" />);

    expect(screen.getByText('Favorites')).toBeInTheDocument();
    expect(screen.getByText('Collections')).toBeInTheDocument();
  });
});

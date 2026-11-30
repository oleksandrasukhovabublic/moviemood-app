import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MovieRating from './MovieRating';

describe('MovieRating', () => {
  it('показує оцінку та підпис', () => {
    render(<MovieRating rating={8.6} language="ua" />);

    expect(screen.getByText('TMDB')).toBeInTheDocument();
    expect(screen.getByText('8.6')).toBeInTheDocument();
    expect(screen.getByText('Оцінка глядачів')).toBeInTheDocument();
  });

  it('ширина смуги пропорційна оцінці', () => {
    const { container } = render(<MovieRating rating={7.5} language="en" />);

    expect(container.querySelector('i').style.width).toBe('75%');
    expect(screen.getByText('Audience score')).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { movies } from '../../../test/fixtures';
import MovieAbout from './MovieAbout';

describe('MovieAbout', () => {
  it('показує сюжет, режисера, рік і кількість оцінок', () => {
    render(<MovieAbout movie={movies[0]} language="ua" />);

    expect(screen.getByText(/Paul Atreides unites with the Fremen/)).toBeInTheDocument();
    expect(screen.getByText('Denis Villeneuve')).toBeInTheDocument();
    expect(screen.getByText('2024')).toBeInTheDocument();
    expect(screen.getByText('520K')).toBeInTheDocument();
    expect(screen.getByText('Режисер')).toBeInTheDocument();
  });

  it('містить оцінку глядачів', () => {
    render(<MovieAbout movie={movies[0]} language="en" />);

    expect(screen.getByText('8.6')).toBeInTheDocument();
    expect(screen.getByText('Director')).toBeInTheDocument();
  });
});

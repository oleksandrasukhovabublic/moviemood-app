import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { movies } from '../../../test/fixtures';
import MovieMetadata from './MovieMetadata';

describe('MovieMetadata', () => {
  it('показує рейтинг, рік, тривалість і жанри', () => {
    render(<MovieMetadata movie={movies[0]} language="ua" />);

    expect(screen.getByText('★ 8.6')).toBeInTheDocument();
    expect(screen.getByText('2024')).toBeInTheDocument();
    expect(screen.getByText('2 год 46 хв')).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi · Adventure')).toBeInTheDocument();
  });

  it('тривалість форматується мовою інтерфейсу', () => {
    render(<MovieMetadata movie={movies[0]} language="en" />);
    expect(screen.getByText('2 h 46 m')).toBeInTheDocument();
  });
});

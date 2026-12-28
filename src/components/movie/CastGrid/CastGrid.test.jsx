import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CastGrid from './CastGrid';

describe('CastGrid', () => {
  it('показує заголовок і картку для кожного актора', () => {
    render(<CastGrid cast={['Актор Один', 'Актор Два', 'Актор Три']} language="ua" />);

    expect(screen.getByRole('heading', { name: 'Акторський склад' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByText('Актор Два')).toBeInTheDocument();
  });

  it('для великого складу повторює фото по колу', () => {
    render(<CastGrid cast={['A', 'B', 'C', 'D', 'E']} language="en" />);

    expect(screen.getByRole('heading', { name: 'Cast' })).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(5);
  });
});

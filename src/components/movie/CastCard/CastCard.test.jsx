import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CastCard from './CastCard';

describe('CastCard', () => {
  it('показує фото й імʼя актора', () => {
    render(<CastCard name="Zendaya" photo="/zendaya.jpg" language="ua" />);

    expect(screen.getByAltText('Zendaya')).toHaveAttribute('src', '/zendaya.jpg');
    expect(screen.getByText('Zendaya')).toBeInTheDocument();
    expect(screen.getByText('Актор / акторка')).toBeInTheDocument();
  });

  it('англійською підписує «Actor»', () => {
    render(<CastCard name="Zendaya" photo="/z.jpg" language="en" />);
    expect(screen.getByText('Actor')).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import BenefitsSection from './BenefitsSection';

describe('BenefitsSection', () => {
  it('показує заголовок і чотири переваги українською', () => {
    render(<BenefitsSection language="ua" />);

    expect(screen.getByRole('heading', { name: 'Твій особистий кінопростір' })).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getByText('Власні добірки')).toBeInTheDocument();
    expect(screen.getByText('Mood-рекомендації')).toBeInTheDocument();
  });

  it('англійською показує англійські підписи', () => {
    render(<BenefitsSection language="en" />);

    expect(screen.getByRole('heading', { name: 'Your personal cinema space' })).toBeInTheDocument();
    expect(screen.getByText('Custom collections')).toBeInTheDocument();
  });
});

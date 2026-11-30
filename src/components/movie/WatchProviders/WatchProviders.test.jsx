import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import WatchProviders from './WatchProviders';

describe('WatchProviders', () => {
  it('показує стільки платформ, скільки сервісів у фільму', () => {
    render(<WatchProviders streaming={['MEGOGO', 'SWEET.TV']} language="ua" />);

    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText('Netflix')).toBeInTheDocument();
    expect(screen.getByText('MEGOGO')).toBeInTheDocument();
  });

  it('завжди показує хоча б одну платформу', () => {
    render(<WatchProviders streaming={[]} language="en" />);

    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('button', { name: /Watch now/ })).toBeInTheDocument();
  });

  it('показує не більше трьох платформ', () => {
    render(<WatchProviders streaming={['a', 'b', 'c', 'd', 'e']} language="ua" />);
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });
});

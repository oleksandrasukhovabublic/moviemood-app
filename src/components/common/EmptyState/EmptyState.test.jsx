import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EmptyState from './EmptyState';

describe('EmptyState', () => {
  it('показує заголовок і текст', () => {
    render(<EmptyState title="Нічого не знайдено" text="Спробуй змінити фільтри." />);

    expect(screen.getByText('Нічого не знайдено')).toBeInTheDocument();
    expect(screen.getByText('Спробуй змінити фільтри.')).toBeInTheDocument();
  });
});

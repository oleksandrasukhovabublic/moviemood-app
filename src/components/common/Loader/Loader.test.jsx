import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Loader from './Loader';

describe('Loader', () => {
  it('має роль status для скрінрідерів', () => {
    render(<Loader />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('показує підпис, якщо він заданий', () => {
    render(<Loader label="Завантаження…" />);
    expect(screen.getByText('Завантаження…')).toBeInTheDocument();
  });

  it('без підпису не рендерить абзац', () => {
    const { container } = render(<Loader />);
    expect(container.querySelector('p')).toBeNull();
  });

  it('підтримує режим fullscreen', () => {
    render(<Loader fullscreen label="Перевірка сесії" />);
    expect(screen.getByText('Перевірка сесії')).toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import TrailerModal from './TrailerModal';

describe('TrailerModal', () => {
  it('показує заголовок і назву фільму українською', () => {
    render(<TrailerModal movie={movies[0]} language="ua" onClose={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Офіційний трейлер' })).toBeInTheDocument();
    expect(screen.getByText('Паралельні життя')).toBeInTheDocument();
  });

  it('англійською показує оригінальну назву', () => {
    render(<TrailerModal movie={movies[0]} language="en" onClose={() => {}} />);

    expect(screen.getByRole('heading', { name: 'Official trailer' })).toBeInTheDocument();
    expect(screen.getByText('Dune: Part Two')).toBeInTheDocument();
  });

  it('кнопка закриття викликає onClose', () => {
    const onClose = vi.fn();
    render(<TrailerModal movie={movies[0]} language="ua" onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

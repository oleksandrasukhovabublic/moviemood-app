import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import GenreFilter from './GenreFilter';

describe('GenreFilter', () => {
  it('показує список жанрів і вибране значення', () => {
    render(<GenreFilter value="Drama" onChange={() => {}} language="ua" />);

    expect(screen.getByLabelText('ЖАНР')).toHaveValue('Drama');
    expect(screen.getByRole('option', { name: 'Усі жанри' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(5);
  });

  it('викликає onChange з обраним жанром', () => {
    const onChange = vi.fn();
    render(<GenreFilter value="all" onChange={onChange} language="ua" />);

    fireEvent.change(screen.getByLabelText('ЖАНР'), { target: { value: 'Comedy' } });

    expect(onChange).toHaveBeenCalledWith('Comedy');
  });

  it('англійською підписує «All genres»', () => {
    render(<GenreFilter value="all" onChange={() => {}} language="en" />);
    expect(screen.getByRole('option', { name: 'All genres' })).toBeInTheDocument();
  });
});

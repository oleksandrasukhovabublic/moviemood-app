import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SortSelector from './SortSelector';

describe('SortSelector', () => {
  it('містить три варіанти сортування', () => {
    render(<SortSelector value="popular" onChange={() => {}} language="ua" />);

    expect(screen.getByLabelText('СОРТУВАТИ')).toHaveValue('popular');
    expect(screen.getByRole('option', { name: 'Популярність' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Рейтинг' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Рік' })).toBeInTheDocument();
  });

  it('викликає onChange зі значенням сортування', () => {
    const onChange = vi.fn();
    render(<SortSelector value="popular" onChange={onChange} language="en" />);

    fireEvent.change(screen.getByLabelText('SORT BY'), { target: { value: 'year' } });

    expect(onChange).toHaveBeenCalledWith('year');
  });
});

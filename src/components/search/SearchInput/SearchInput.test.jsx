import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import SearchInput from './SearchInput';

describe('SearchInput', () => {
  it('показує значення та підказку', () => {
    render(<SearchInput value="dune" onChange={() => {}} placeholder="Пошук фільмів" />);

    expect(screen.getByPlaceholderText('Пошук фільмів')).toHaveValue('dune');
  });

  it('передає введений текст у onChange', () => {
    const onChange = vi.fn();
    render(<SearchInput value="" onChange={onChange} placeholder="Пошук" />);

    fireEvent.change(screen.getByPlaceholderText('Пошук'), { target: { value: 'matrix' } });

    expect(onChange).toHaveBeenCalledWith('matrix');
  });

  it('викликає onFocus при фокусі', () => {
    const onFocus = vi.fn();
    render(<SearchInput value="" onChange={() => {}} onFocus={onFocus} placeholder="Пошук" />);

    fireEvent.focus(screen.getByPlaceholderText('Пошук'));

    expect(onFocus).toHaveBeenCalled();
  });
});

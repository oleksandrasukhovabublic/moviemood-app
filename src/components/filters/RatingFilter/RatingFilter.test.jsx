import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RatingFilter from './RatingFilter';

describe('RatingFilter', () => {
  it('показує поточне значення з одним знаком після коми', () => {
    render(<RatingFilter value={6} onChange={() => {}} language="ua" />);

    expect(screen.getByText('6.0+')).toBeInTheDocument();
    expect(screen.getByLabelText(/РЕЙТИНГ/)).toHaveValue('6');
  });

  it('передає число в onChange', () => {
    const onChange = vi.fn();
    render(<RatingFilter value={6} onChange={onChange} language="en" />);

    fireEvent.change(screen.getByLabelText(/RATING/), { target: { value: '7.5' } });

    expect(onChange).toHaveBeenCalledWith(7.5);
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import YearFilter from './YearFilter';

describe('YearFilter', () => {
  it('показує рік зі знаком «+»', () => {
    render(<YearFilter value={1990} onChange={() => {}} language="ua" />);

    expect(screen.getByText('1990+')).toBeInTheDocument();
    expect(screen.getByLabelText(/РІК ВИПУСКУ/)).toHaveValue('1990');
  });

  it('передає число в onChange', () => {
    const onChange = vi.fn();
    render(<YearFilter value={1990} onChange={onChange} language="en" />);

    fireEvent.change(screen.getByLabelText(/RELEASE YEAR/), { target: { value: '2010' } });

    expect(onChange).toHaveBeenCalledWith(2010);
  });
});

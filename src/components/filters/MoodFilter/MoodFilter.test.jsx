import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MoodFilter from './MoodFilter';

describe('MoodFilter', () => {
  it('показує кнопки настроїв і позначає активну', () => {
    render(<MoodFilter value="cozy" onChange={() => {}} language="ua" />);

    expect(screen.getAllByRole('button')).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Релакс', pressed: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Драйв', pressed: false })).toBeInTheDocument();
  });

  it('викликає onChange з ключем настрою', () => {
    const onChange = vi.fn();
    render(<MoodFilter value="all" onChange={onChange} language="ua" />);

    fireEvent.click(screen.getByRole('button', { name: 'Драйв' }));

    expect(onChange).toHaveBeenCalledWith('thrilling');
  });

  it('підтримує англійські підписи', () => {
    render(<MoodFilter value="all" onChange={() => {}} language="en" />);
    expect(screen.getByRole('button', { name: 'Adrenaline' })).toBeInTheDocument();
  });
});

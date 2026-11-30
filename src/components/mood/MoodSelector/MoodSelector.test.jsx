import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MoodSelector from './MoodSelector';

describe('MoodSelector', () => {
  it('показує п’ять карток настрою', () => {
    render(<MoodSelector language="ua" selectedIndex={1} onSelect={() => {}} />);

    expect(screen.getAllByRole('button')).toHaveLength(5);
    expect(screen.getByText('Релакс та спокій')).toBeInTheDocument();
  });

  it('активною є лише картка з обраним індексом', () => {
    render(<MoodSelector language="ua" selectedIndex={2} onSelect={() => {}} />);

    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(screen.getByText('Заплутаний сюжет').closest('button')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('передає індекс обраної картки в onSelect', () => {
    const onSelect = vi.fn();
    render(<MoodSelector language="en" selectedIndex={0} onSelect={onSelect} />);

    fireEvent.click(screen.getByText('Mind Bending'));

    expect(onSelect).toHaveBeenCalledWith(2);
  });
});

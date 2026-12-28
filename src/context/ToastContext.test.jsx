import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useToast } from '../hooks/useToast';
import { ToastProvider } from './ToastContext';

function Probe({ message = 'Збережено', type }) {
  const { showToast } = useToast();
  return <button onClick={() => showToast(message, type)}>show</button>;
}

const renderProbe = (props) =>
  render(
    <ToastProvider>
      <Probe {...props} />
    </ToastProvider>
  );

describe('ToastProvider', () => {
  it('показує повідомлення', () => {
    renderProbe();

    fireEvent.click(screen.getByText('show'));

    expect(screen.getByText('Збережено')).toBeInTheDocument();
  });

  it('закривається кнопкою ×', () => {
    renderProbe();
    fireEvent.click(screen.getByText('show'));

    fireEvent.click(screen.getByRole('button', { name: '×' }));

    expect(screen.queryByText('Збережено')).not.toBeInTheDocument();
  });

  it('зникає автоматично приблизно через 4 секунди', () => {
    vi.useFakeTimers();
    try {
      renderProbe();
      fireEvent.click(screen.getByText('show'));
      expect(screen.getByText('Збережено')).toBeInTheDocument();

      act(() => vi.advanceTimersByTime(3900));

      expect(screen.queryByText('Збережено')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('зберігає не більше чотирьох повідомлень одночасно', () => {
    renderProbe();

    for (let i = 0; i < 6; i += 1) fireEvent.click(screen.getByText('show'));

    expect(screen.getAllByRole('button', { name: '×' })).toHaveLength(4);
  });
});

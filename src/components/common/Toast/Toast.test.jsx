import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Toast from './Toast';

const toasts = [
  { id: 1, message: 'Збережено', type: 'success' },
  { id: 2, message: 'Помилка', type: 'error' },
];

describe('Toast', () => {
  it('показує всі повідомлення', () => {
    render(<Toast toasts={toasts} onDismiss={() => {}} />);

    expect(screen.getByText('Збережено')).toBeInTheDocument();
    expect(screen.getByText('Помилка')).toBeInTheDocument();
  });

  it('контейнер доступний як область status', () => {
    render(<Toast toasts={[]} onDismiss={() => {}} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('кнопка × закриває конкретне повідомлення', () => {
    const onDismiss = vi.fn();
    render(<Toast toasts={toasts} onDismiss={onDismiss} />);

    fireEvent.click(screen.getAllByRole('button', { name: '×' })[1]);

    expect(onDismiss).toHaveBeenCalledWith(2);
  });

  it('працює з невідомим типом повідомлення', () => {
    render(<Toast toasts={[{ id: 3, message: 'Інфо', type: 'other' }]} onDismiss={() => {}} />);
    expect(screen.getByText('Інфо')).toBeInTheDocument();
  });
});

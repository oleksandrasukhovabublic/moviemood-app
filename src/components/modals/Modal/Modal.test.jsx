import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Modal from './Modal';

describe('Modal', () => {
  it('показує діалог із вмістом', () => {
    render(
      <Modal onClose={() => {}}>
        <p>Вміст вікна</p>
      </Modal>
    );

    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Вміст вікна')).toBeInTheDocument();
  });

  it('кнопка закриття має підпис closeLabel і викликає onClose', () => {
    const onClose = vi.fn();
    render(
      <Modal onClose={onClose} closeLabel="Закрити">
        <p>x</p>
      </Modal>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('за замовчуванням підпис кнопки закриття — Close', () => {
    render(
      <Modal onClose={() => {}}>
        <p>x</p>
      </Modal>
    );
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('клік по затемненню закриває вікно, а клік усередині — ні', () => {
    const onClose = vi.fn();
    render(
      <Modal onClose={onClose}>
        <p>Усередині</p>
      </Modal>
    );

    fireEvent.click(screen.getByText('Усередині'));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('dialog').parentElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('підтримує розміри та додатковий клас', () => {
    const { rerender } = render(
      <Modal size="small" className="extra" onClose={() => {}}>
        <p>x</p>
      </Modal>
    );
    expect(screen.getByRole('dialog').className).toContain('extra');

    rerender(
      <Modal size="bare" onClose={() => {}}>
        <p>x</p>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

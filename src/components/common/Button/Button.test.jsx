import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Button from './Button';

describe('Button', () => {
  it('за замовчуванням це кнопка типу button з варіантом primary', () => {
    render(<Button>Зберегти</Button>);

    const button = screen.getByRole('button', { name: 'Зберегти' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.className).toContain('button--primary');
  });

  it('підтримує варіант glass, тип submit і додатковий клас', () => {
    render(
      <Button variant="glass" type="submit" className="extra">
        Надіслати
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Надіслати' });
    expect(button.className).toContain('button--glass');
    expect(button.className).toContain('extra');
    expect(button).toHaveAttribute('type', 'submit');
  });

  it('викликає onClick', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Натисни</Button>);

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('у стані loading блокується і показує loadingText', () => {
    render(
      <Button loading loadingText="Збереження…">
        Зберегти
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Збереження…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('якщо loadingText не задано, лишає звичайний текст', () => {
    render(<Button loading>Зберегти</Button>);
    expect(screen.getByRole('button', { name: 'Зберегти' })).toBeDisabled();
  });

  it('disabled блокує кнопку', () => {
    render(<Button disabled>Недоступно</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

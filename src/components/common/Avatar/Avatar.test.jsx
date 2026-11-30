import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Avatar from './Avatar';

describe('Avatar', () => {
  it('без фото показує ініціали', () => {
    const { container } = render(<Avatar initials="СК" />);

    expect(container).toHaveTextContent('СК');
    expect(container.querySelector('img')).toBeNull();
  });

  it('із фото показує зображення замість ініціалів', () => {
    const { container } = render(<Avatar src="/me.png" initials="СК" />);

    expect(container.querySelector('img')).toHaveAttribute('src', '/me.png');
    expect(container).not.toHaveTextContent('СК');
  });

  it('індикатор статусу з’являється лише коли status = true', () => {
    const { container, rerender } = render(<Avatar initials="СК" />);
    expect(container.querySelectorAll('span')).toHaveLength(0);

    rerender(<Avatar initials="СК" status />);
    expect(container.querySelectorAll('span')).toHaveLength(1);
  });
});

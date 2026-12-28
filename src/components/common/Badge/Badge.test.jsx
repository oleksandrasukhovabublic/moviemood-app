import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Badge from './Badge';

describe('Badge', () => {
  it('показує вміст', () => {
    render(<Badge>92% збіг</Badge>);
    expect(screen.getByText('92% збіг')).toBeInTheDocument();
  });

  it('працює з різними тонами, зокрема невідомим', () => {
    render(
      <>
        <Badge tone="success">Успіх</Badge>
        <Badge tone="unknown">Інше</Badge>
      </>
    );
    expect(screen.getByText('Успіх')).toBeInTheDocument();
    expect(screen.getByText('Інше')).toBeInTheDocument();
  });
});

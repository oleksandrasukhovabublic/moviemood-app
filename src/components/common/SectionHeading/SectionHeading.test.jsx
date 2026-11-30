import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SectionHeading from './SectionHeading';

describe('SectionHeading', () => {
  it('показує надзаголовок і заголовок', () => {
    render(<SectionHeading eyebrow="ПІДІБРАНО" title="Рекомендації" />);

    expect(screen.getByText('ПІДІБРАНО')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Рекомендації', level: 2 })).toBeInTheDocument();
  });

  it('показує додатковий елемент action', () => {
    render(<SectionHeading eyebrow="a" title="b" action={<button>Увесь каталог</button>} />);
    expect(screen.getByRole('button', { name: 'Увесь каталог' })).toBeInTheDocument();
  });
});

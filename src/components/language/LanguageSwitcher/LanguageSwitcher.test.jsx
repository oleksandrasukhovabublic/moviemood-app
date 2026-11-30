import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LanguageSwitcher from './LanguageSwitcher';

describe('LanguageSwitcher', () => {
  it('має кнопки UA та EN', () => {
    render(<LanguageSwitcher language="ua" onChange={() => {}} />);

    expect(screen.getByRole('button', { name: 'UA' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'EN' })).toBeInTheDocument();
  });

  it('кнопки викликають onChange з кодом мови', () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher language="ua" onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    fireEvent.click(screen.getByRole('button', { name: 'UA' }));

    expect(onChange).toHaveBeenNthCalledWith(1, 'en');
    expect(onChange).toHaveBeenNthCalledWith(2, 'ua');
  });

  it('підпис області залежить від мови', () => {
    const { rerender } = render(<LanguageSwitcher language="ua" onChange={() => {}} />);
    expect(screen.getByLabelText('Вибір мови')).toBeInTheDocument();

    rerender(<LanguageSwitcher language="en" onChange={() => {}} />);
    expect(screen.getByLabelText('Language')).toBeInTheDocument();
  });
});

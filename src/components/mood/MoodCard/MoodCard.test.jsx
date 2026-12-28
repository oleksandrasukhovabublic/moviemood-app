import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MoodCard from './MoodCard';

const props = { icon: '△', title: 'Адреналіновий драйв', text: 'Екшн', language: 'ua' };

describe('MoodCard', () => {
  it('показує іконку, заголовок і текст', () => {
    render(<MoodCard {...props} isActive={false} onSelect={() => {}} />);

    expect(screen.getByText('△')).toBeInTheDocument();
    expect(screen.getByText('Адреналіновий драйв')).toBeInTheDocument();
    expect(screen.getByText('Екшн')).toBeInTheDocument();
    expect(screen.getByText(/Обрати настрій/)).toBeInTheDocument();
  });

  it('позначає активну картку через aria-pressed', () => {
    const { rerender } = render(<MoodCard {...props} isActive onSelect={() => {}} />);
    expect(screen.getByRole('button', { pressed: true })).toBeInTheDocument();

    rerender(<MoodCard {...props} isActive={false} onSelect={() => {}} />);
    expect(screen.getByRole('button', { pressed: false })).toBeInTheDocument();
  });

  it('викликає onSelect по кліку', () => {
    const onSelect = vi.fn();
    render(<MoodCard {...props} isActive={false} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('англійською підписує «Choose mood»', () => {
    render(<MoodCard {...props} language="en" isActive={false} onSelect={() => {}} />);
    expect(screen.getByText(/Choose mood/)).toBeInTheDocument();
  });
});

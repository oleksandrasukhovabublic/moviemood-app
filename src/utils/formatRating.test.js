import { describe, expect, it } from 'vitest';
import { formatRating } from './formatRating';

describe('formatRating', () => {
  it('показує один знак після коми', () => {
    expect(formatRating(8)).toBe('8.0');
    expect(formatRating(8.66)).toBe('8.7');
    expect(formatRating('7.5')).toBe('7.5');
  });

  it('для відсутньої або некоректної оцінки повертає тире', () => {
    expect(formatRating(null)).toBe('—');
    expect(formatRating('')).toBe('—');
    expect(formatRating('abc')).toBe('—');
  });
});

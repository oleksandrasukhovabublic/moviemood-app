import { describe, expect, it } from 'vitest';
import { createInitials } from './createInitials';

describe('createInitials', () => {
  it('бере першу літеру кожного слова великою', () => {
    expect(createInitials('саша коваль')).toBe('СК');
  });

  it('обмежує результат двома літерами', () => {
    expect(createInitials('Іван Петрович Коваленко')).toBe('ІП');
  });

  it('ігнорує зайві пробіли', () => {
    expect(createInitials('  Анна   Лі ')).toBe('АЛ');
  });

  it('для порожнього або відсутнього імені повертає порожній рядок', () => {
    expect(createInitials('')).toBe('');
    expect(createInitials(undefined)).toBe('');
  });
});

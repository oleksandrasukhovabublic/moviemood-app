import { describe, expect, it } from 'vitest';
import { getLocalizedTitle } from './getLocalizedTitle';

describe('getLocalizedTitle', () => {
  it('рядок повертає без змін', () => {
    expect(getLocalizedTitle('Вечір хорорів', 'en')).toBe('Вечір хорорів');
  });

  it('з об’єкта { ua, en } вибирає потрібну мову', () => {
    const title = { ua: 'Добірка', en: 'Collection' };
    expect(getLocalizedTitle(title, 'ua')).toBe('Добірка');
    expect(getLocalizedTitle(title, 'en')).toBe('Collection');
  });

  it('якщо потрібної мови немає, бере іншу', () => {
    expect(getLocalizedTitle({ ua: 'Лише укр' }, 'en')).toBe('Лише укр');
    expect(getLocalizedTitle({ en: 'Only en' }, 'ua')).toBe('Only en');
  });

  it('для порожнього значення повертає порожній рядок', () => {
    expect(getLocalizedTitle(undefined, 'ua')).toBe('');
    expect(getLocalizedTitle({}, 'ua')).toBe('');
  });
});

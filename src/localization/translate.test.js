import { describe, expect, it } from 'vitest';
import { translate } from './index';
import { translations } from './translations';

describe('translate', () => {
  it('повертає переклад за ключем з вкладеного словника', () => {
    expect(translate('ua', 'common.close')).toBe('Закрити');
    expect(translate('en', 'common.close')).toBe('Close');
  });

  it('підставляє змінні в шаблон', () => {
    expect(translate('ua', 'auth.welcome', { name: 'Саша' })).toBe('Вітаємо, Саша!');
  });

  it('якщо змінної не передали, лишає плейсхолдер', () => {
    expect(translate('ua', 'auth.welcome')).toBe('Вітаємо, {name}!');
  });

  it('якщо ключа немає, повертає сам ключ', () => {
    expect(translate('ua', 'unknown.key')).toBe('unknown.key');
    expect(translate('ua', 'common')).toBe('common');
  });

  it('для невідомої мови використовує українську', () => {
    expect(translate('de', 'common.close')).toBe('Закрити');
  });

  it('англійський і український словники мають однакові ключі', () => {
    const keys = (object, prefix = '') =>
      Object.entries(object).flatMap(([key, value]) =>
        typeof value === 'object' ? keys(value, `${prefix}${key}.`) : [`${prefix}${key}`]
      );
    expect(keys(translations.en).sort()).toEqual(keys(translations.ua).sort());
  });
});

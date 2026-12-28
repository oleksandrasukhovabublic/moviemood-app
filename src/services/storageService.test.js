import { describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '../utils/constants';
import { storageService } from './storageService';

describe('storageService', () => {
  it('зберігає, читає та видаляє значення', () => {
    storageService.set('key', 'value');
    expect(storageService.get('key')).toBe('value');

    storageService.remove('key');
    expect(storageService.get('key')).toBeNull();
  });

  it('токен зберігається під ключем moviemood-token', () => {
    expect(storageService.getToken()).toBeNull();

    storageService.setToken('abc');
    expect(window.localStorage.getItem(STORAGE_KEYS.token)).toBe('abc');
    expect(storageService.getToken()).toBe('abc');

    storageService.clearToken();
    expect(storageService.getToken()).toBeNull();
  });

  it('не падає, якщо localStorage недоступний', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(storageService.get('key')).toBeNull();
    expect(() => storageService.set('key', 'value')).not.toThrow();
  });
});

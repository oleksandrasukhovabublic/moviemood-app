import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  it('без збереженого значення повертає початкове і записує його', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'dark'));

    expect(result.current[0]).toBe('dark');
    expect(window.localStorage.getItem('theme')).toBe('"dark"');
  });

  it('читає збережене JSON-значення', () => {
    window.localStorage.setItem('theme', JSON.stringify('light'));

    const { result } = renderHook(() => useLocalStorage('theme', 'dark'));

    expect(result.current[0]).toBe('light');
  });

  it('читає старе значення, збережене звичайним рядком', () => {
    window.localStorage.setItem('theme', 'light');

    const { result } = renderHook(() => useLocalStorage('theme', 'dark'));

    expect(result.current[0]).toBe('light');
  });

  it('зберігає нове значення', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'dark'));

    act(() => result.current[1]('light'));

    expect(result.current[0]).toBe('light');
    expect(window.localStorage.getItem('theme')).toBe('"light"');
  });
});

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom не вміє прокручувати сторінку — замінюємо на заглушку
beforeEach(() => {
  window.scrollTo = vi.fn();
});

// Після кожного тесту: прибираємо відрендерені компоненти, мокі та localStorage,
// щоб тести не впливали один на одного
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

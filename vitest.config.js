import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

// Конфігурація тестів (Vitest). Налаштування Vite (React-плагін тощо) беремо з vite.config.js.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      // jsdom імітує браузер (DOM, localStorage) у Node.js
      environment: 'jsdom',
      // виконується перед кожним файлом тестів: jest-dom, очищення після тесту
      setupFiles: ['./src/test/setup.js'],
      include: ['src/**/*.test.{js,jsx}'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'html', 'lcov'],
        reportsDirectory: './coverage',
        // у звіт потрапляє весь код застосунку, навіть якщо тестів на нього ще немає
        include: ['src/**/*.{js,jsx}'],
        exclude: ['src/main.jsx', 'src/test/**', 'src/**/*.test.{js,jsx}'],
      },
    },
  })
);

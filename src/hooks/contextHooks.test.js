import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAppModals } from './useAppModals';
import { useAuth } from './useAuth';
import { useLanguage } from './useLanguage';
import { useMovieContext } from './useMovieContext';
import { useToast } from './useToast';

// Кожен хук контексту має чітко повідомляти, якщо його викликали поза провайдером
describe('хуки контекстів поза провайдером', () => {
  const cases = [
    ['useAuth', useAuth, /AuthProvider/],
    ['useLanguage', useLanguage, /LanguageProvider/],
    ['useToast', useToast, /ToastProvider/],
    ['useAppModals', useAppModals, /ModalProvider/],
    ['useMovieContext', useMovieContext, /MovieProvider/],
  ];

  cases.forEach(([name, hook, message]) => {
    it(`${name} кидає зрозумілу помилку`, () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => renderHook(() => hook())).toThrow(message);
    });
  });
});

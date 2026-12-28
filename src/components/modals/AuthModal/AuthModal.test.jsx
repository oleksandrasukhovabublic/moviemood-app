import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../../context/AuthContext';
import { LanguageProvider } from '../../../context/LanguageContext';
import { ToastProvider } from '../../../context/ToastContext';
import { user } from '../../../test/fixtures';
import { mockFetch } from '../../../test/mockFetch';
import AuthModal from './AuthModal';

// AuthModal разом зі справжнім AuthProvider: так перевіряється й перехід після входу
const setup = ({ redirectTo } = {}) => {
  const onClose = vi.fn();
  render(
    <MemoryRouter>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <Routes>
              <Route path="/profile" element={<div>Сторінка профілю</div>} />
              <Route path="*" element={<AuthModal onClose={onClose} redirectTo={redirectTo} />} />
            </Routes>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </MemoryRouter>
  );
  return { onClose };
};

const logIn = () => {
  fireEvent.change(screen.getByPlaceholderText('name@example.com'), {
    target: { value: 'demo@moviemood.com' },
  });
  fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'demo1234' } });
  fireEvent.click(screen.getByRole('button', { name: 'Увійти' }));
};

describe('AuthModal', () => {
  it('за замовчуванням відкрита вкладка входу', () => {
    mockFetch({});
    setup();

    expect(screen.getByRole('dialog', { name: 'Раді бачити знову' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Вхід', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeInTheDocument();
  });

  it('перемикається на реєстрацію і назад', () => {
    mockFetch({});
    setup();

    fireEvent.click(screen.getByRole('tab', { name: 'Реєстрація' }));
    expect(screen.getByRole('dialog', { name: 'Створи акаунт' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Зареєструватися' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Вхід' }));
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeInTheDocument();
  });

  it('закривається хрестиком і кліком по затемненню (mousedown)', () => {
    mockFetch({});
    const { onClose } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement);
    fireEvent.mouseDown(screen.getByRole('dialog'));

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('після успішного входу закривається', async () => {
    mockFetch({ 'POST /auth/login': { token: 't', user } });
    const { onClose } = setup();

    logIn();

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('після входу переходить на сторінку redirectTo', async () => {
    mockFetch({ 'POST /auth/login': { token: 't', user } });
    setup({ redirectTo: '/profile' });

    logIn();

    expect(await screen.findByText('Сторінка профілю')).toBeInTheDocument();
  });

  it('якщо вхід не вдався, вікно лишається відкритим', async () => {
    mockFetch({
      'POST /auth/login': { __status: 401, data: { message: 'Невірний email або пароль' } },
    });
    const { onClose } = setup();

    logIn();

    expect(await screen.findByRole('alert')).toHaveTextContent('Невірний email або пароль');
    expect(onClose).not.toHaveBeenCalled();
  });
});

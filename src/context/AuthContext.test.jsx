import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAuth } from '../hooks/useAuth';
import { user } from '../test/fixtures';
import { mockFetch, reply } from '../test/mockFetch';
import { AUTH_EXPIRED_EVENT } from '../utils/constants';
import { AuthProvider } from './AuthContext';
import { LanguageProvider } from './LanguageContext';
import { ToastProvider } from './ToastContext';

function Probe() {
  const {
    user: current,
    status,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateUser,
  } = useAuth();
  const safe = (action) => () => action().catch(() => {});
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="flags">{`${isAuthenticated}/${isLoading}`}</span>
      <span data-testid="name">{current?.name ?? 'none'}</span>
      <button onClick={safe(() => login({ email: 'a@b.com', password: '123456' }))}>login</button>
      <button
        onClick={safe(() => register({ name: 'Іван', email: 'a@b.com', password: '123456' }))}
      >
        register
      </button>
      <button onClick={safe(() => logout())}>logout</button>
      <button onClick={() => updateUser({ ...user, name: 'Нове імʼя' })}>update</button>
    </div>
  );
}

const renderAuth = () =>
  render(
    <LanguageProvider>
      <ToastProvider>
        <AuthProvider>
          <Probe />
        </AuthProvider>
      </ToastProvider>
    </LanguageProvider>
  );

describe('AuthProvider', () => {
  it('без токена починає як гість і не робить запитів', () => {
    const fetchMock = mockFetch({});

    renderAuth();

    expect(screen.getByTestId('status')).toHaveTextContent('guest');
    expect(screen.getByTestId('flags')).toHaveTextContent('false/false');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('із збереженим токеном відновлює сесію', async () => {
    window.localStorage.setItem('moviemood-token', 'saved');
    mockFetch({ 'GET /auth/me': user });

    renderAuth();
    expect(screen.getByTestId('status')).toHaveTextContent('loading');

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(screen.getByTestId('name')).toHaveTextContent('Саша Коваль');
  });

  it('якщо токен недійсний, стає гостем', async () => {
    window.localStorage.setItem('moviemood-token', 'bad');
    mockFetch({ 'GET /auth/me': reply(401, { message: 'Необхідна авторизація' }) });

    renderAuth();

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('guest'));
    expect(window.localStorage.getItem('moviemood-token')).toBeNull();
  });

  it('login зберігає токен і авторизує користувача', async () => {
    mockFetch({ 'POST /auth/login': { token: 'new-token', user } });
    renderAuth();

    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(window.localStorage.getItem('moviemood-token')).toBe('new-token');
    expect(screen.getByTestId('name')).toHaveTextContent('Саша Коваль');
  });

  it('невдалий login лишає користувача гостем', async () => {
    const fetchMock = mockFetch({
      'POST /auth/login': reply(401, { message: 'Невірний email або пароль' }),
    });
    renderAuth();

    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.getByTestId('status')).toHaveTextContent('guest');
    expect(window.localStorage.getItem('moviemood-token')).toBeNull();
  });

  it('register одразу авторизує нового користувача', async () => {
    mockFetch({ 'POST /auth/register': { token: 'reg-token', user } });
    renderAuth();

    fireEvent.click(screen.getByText('register'));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));
    expect(window.localStorage.getItem('moviemood-token')).toBe('reg-token');
  });

  it('logout очищає токен навіть якщо сервер недоступний', async () => {
    mockFetch({
      'POST /auth/login': { token: 't', user },
      'POST /auth/logout': new TypeError('Failed to fetch'),
    });
    renderAuth();
    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));

    fireEvent.click(screen.getByText('logout'));

    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('guest'));
    expect(window.localStorage.getItem('moviemood-token')).toBeNull();
    expect(screen.getByTestId('name')).toHaveTextContent('none');
  });

  it('updateUser оновлює дані користувача', async () => {
    mockFetch({ 'POST /auth/login': { token: 't', user } });
    renderAuth();
    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));

    fireEvent.click(screen.getByText('update'));

    expect(screen.getByTestId('name')).toHaveTextContent('Нове імʼя');
  });

  it('якщо сервер відхилив токен, виходить з акаунта й показує повідомлення', async () => {
    mockFetch({ 'POST /auth/login': { token: 't', user } });
    renderAuth();
    fireEvent.click(screen.getByText('login'));
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated'));

    act(() => {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    });

    expect(screen.getByTestId('status')).toHaveTextContent('guest');
    expect(window.localStorage.getItem('moviemood-token')).toBeNull();
    expect(screen.getByText('Сесія закінчилась. Увійди ще раз.')).toBeInTheDocument();
  });
});

import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { user } from '../../../test/fixtures';
import { makeAuth, renderWithContexts } from '../../../test/utils';
import LoginForm from './LoginForm';

const setup = (login = vi.fn().mockResolvedValue(user)) => {
  const onSuccess = vi.fn();
  const utils = renderWithContexts(<LoginForm onSuccess={onSuccess} />, {
    auth: makeAuth({ login }),
  });
  return { ...utils, login, onSuccess };
};

const fill = (container, email, password) => {
  fireEvent.change(container.querySelector('input[name="email"]'), { target: { value: email } });
  fireEvent.change(container.querySelector('input[name="password"]'), {
    target: { value: password },
  });
};
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Увійти' }));

describe('LoginForm', () => {
  it('показує поля email і пароль та підказку про демо-акаунт', () => {
    setup();

    expect(screen.getByLabelText('EMAIL')).toBeInTheDocument();
    expect(screen.getByLabelText('ПАРОЛЬ')).toBeInTheDocument();
    expect(screen.getByText('demo@moviemood.com')).toBeInTheDocument();
  });

  it('не відправляє некоректні дані й показує помилки полів', () => {
    const { login } = setup();

    submit();

    expect(screen.getByText('Введіть коректний email')).toBeInTheDocument();
    expect(screen.getByText('Введіть пароль')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('помилка поля зникає, коли користувач починає вводити', () => {
    const { container } = setup();
    submit();

    fireEvent.change(container.querySelector('input[name="email"]'), {
      target: { value: 'a' },
    });

    expect(screen.queryByText('Введіть коректний email')).not.toBeInTheDocument();
  });

  it('успішний вхід викликає login із обрізаним email, показує вітання і onSuccess', async () => {
    const { container, login, onSuccess, toast } = setup();

    fill(container, '  demo@moviemood.com ', 'demo1234');
    submit();

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(login).toHaveBeenCalledWith({ email: 'demo@moviemood.com', password: 'demo1234' });
    expect(toast.showToast).toHaveBeenCalledWith('Вітаємо, Саша Коваль!', 'success');
  });

  it('невірний пароль показує повідомлення сервера й дозволяє повторити', async () => {
    const invalid = Object.assign(new Error('Невірний email або пароль'), { status: 401 });
    const { container, onSuccess } = setup(vi.fn().mockRejectedValue(invalid));

    fill(container, 'demo@moviemood.com', 'wrong');
    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Невірний email або пароль');
    expect(onSuccess).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeEnabled();
  });

  it('помилка зв’язку із сервером показує окреме повідомлення', async () => {
    const offline = Object.assign(new Error('Не вдалося зʼєднатися із сервером'), { status: 0 });
    const { container } = setup(vi.fn().mockRejectedValue(offline));

    fill(container, 'demo@moviemood.com', 'demo1234');
    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося зʼєднатися із сервером');
  });

  it('під час запиту кнопка заблокована й показує «Входимо…»', async () => {
    const { container } = setup(vi.fn(() => new Promise(() => {})));

    fill(container, 'demo@moviemood.com', 'demo1234');
    submit();

    expect(await screen.findByRole('button', { name: 'Входимо…' })).toBeDisabled();
  });

  it('кнопка «Заповнити» підставляє дані демо-акаунта', () => {
    const { container } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Заповнити' }));

    expect(container.querySelector('input[name="email"]')).toHaveValue('demo@moviemood.com');
    expect(container.querySelector('input[name="password"]')).toHaveValue('demo1234');
  });
});

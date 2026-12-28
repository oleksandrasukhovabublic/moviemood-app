import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { user } from '../../../test/fixtures';
import { makeAuth, renderWithContexts } from '../../../test/utils';
import RegisterForm from './RegisterForm';

const setup = (register = vi.fn().mockResolvedValue(user)) => {
  const onSuccess = vi.fn();
  const utils = renderWithContexts(<RegisterForm onSuccess={onSuccess} />, {
    auth: makeAuth({ register }),
  });
  return { ...utils, register, onSuccess };
};

const fill = (container, values) => {
  Object.entries(values).forEach(([name, value]) =>
    fireEvent.change(container.querySelector(`input[name="${name}"]`), { target: { value } })
  );
};
const valid = {
  name: ' Іван Петров ',
  email: ' ivan@test.com ',
  password: 'secret1',
  confirmPassword: 'secret1',
};
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Зареєструватися' }));

describe('RegisterForm', () => {
  it('показує чотири поля', () => {
    setup();

    expect(screen.getByLabelText('ІМ’Я')).toBeInTheDocument();
    expect(screen.getByLabelText('EMAIL')).toBeInTheDocument();
    expect(screen.getByLabelText('ПАРОЛЬ')).toBeInTheDocument();
    expect(screen.getByLabelText('ПІДТВЕРДЖЕННЯ ПАРОЛЯ')).toBeInTheDocument();
  });

  it('порожня форма: показує помилки та не викликає register', () => {
    const { register } = setup();

    submit();

    expect(screen.getByText('Вкажіть імʼя')).toBeInTheDocument();
    expect(screen.getByText('Введіть коректний email')).toBeInTheDocument();
    expect(screen.getByText('Пароль має містити щонайменше 6 символів')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('перевіряє збіг паролів', () => {
    const { container, register } = setup();

    fill(container, { ...valid, confirmPassword: 'other' });
    submit();

    expect(screen.getByText('Паролі не збігаються')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('успішна реєстрація передає обрізані дані, показує повідомлення і onSuccess', async () => {
    const { container, register, onSuccess, toast } = setup();

    fill(container, valid);
    submit();

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(register).toHaveBeenCalledWith({
      name: 'Іван Петров',
      email: 'ivan@test.com',
      password: 'secret1',
    });
    expect(toast.showToast).toHaveBeenCalledWith('Акаунт створено. Ласкаво просимо!', 'success');
  });

  it('зайнятий email показує відповідне повідомлення', async () => {
    const taken = Object.assign(new Error('Користувач з таким email вже існує'), { status: 409 });
    const { container, onSuccess } = setup(vi.fn().mockRejectedValue(taken));

    fill(container, valid);
    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Користувач з таким email вже існує'
    );
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('під час запиту кнопка заблокована', async () => {
    const { container } = setup(vi.fn(() => new Promise(() => {})));

    fill(container, valid);
    submit();

    expect(await screen.findByRole('button', { name: 'Створюємо акаунт…' })).toBeDisabled();
  });
});

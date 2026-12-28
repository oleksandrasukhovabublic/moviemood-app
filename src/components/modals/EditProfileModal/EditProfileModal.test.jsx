import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { user } from '../../../test/fixtures';
import { mockFetch, reply } from '../../../test/mockFetch';
import { makeAuthenticated, renderWithContexts } from '../../../test/utils';
import EditProfileModal from './EditProfileModal';

const setup = (routes = {}, options = {}) => {
  const fetchMock = mockFetch({
    'PATCH /profile': ({ body }) => ({ ...user, ...body }),
    ...routes,
  });
  const onClose = vi.fn();
  const utils = renderWithContexts(<EditProfileModal onClose={onClose} />, {
    auth: makeAuthenticated(),
    ...options,
  });
  return { ...utils, fetchMock, onClose };
};

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Зберегти' }));

describe('EditProfileModal', () => {
  it('показує діалог із поточними даними користувача', () => {
    setup();

    expect(screen.getByRole('dialog', { name: 'Редагувати профіль' })).toBeInTheDocument();
    expect(screen.getByLabelText('ІМ’Я')).toHaveValue('Саша Коваль');
    expect(screen.getByLabelText('ІМ’Я КОРИСТУВАЧА')).toHaveValue('@sasha.movies');
    expect(screen.getByLabelText('ПРО СЕБЕ')).toHaveValue('Люблю кіно');
  });

  it('зберігає зміни: PATCH /profile, оновлення користувача, повідомлення та закриття', async () => {
    const { fetchMock, onClose, auth, toast } = setup();

    fireEvent.change(screen.getByLabelText('ПРО СЕБЕ'), { target: { value: 'Нове біо' } });
    fireEvent.change(screen.getByLabelText('ІМ’Я'), { target: { value: '  Олена Іваненко ' } });
    submit();

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/profile');
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(init.body)).toMatchObject({ name: 'Олена Іваненко', bio: 'Нове біо' });
    expect(auth.updateUser).toHaveBeenCalledWith(expect.objectContaining({ bio: 'Нове біо' }));
    expect(toast.showToast).toHaveBeenCalledWith('Профіль оновлено', 'success');
  });

  it('не зберігає порожнє імʼя', () => {
    const { fetchMock } = setup();

    fireEvent.change(screen.getByLabelText('ІМ’Я'), { target: { value: '   ' } });
    submit();

    expect(screen.getByRole('alert')).toHaveTextContent('Вкажіть імʼя');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('показує помилку сервера і не закривається', async () => {
    const { onClose } = setup({ 'PATCH /profile': reply(500, { message: 'Збій сервера' }) });

    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Збій сервера');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ініціали в аватарі оновлюються разом з імʼям', () => {
    const { container } = setup();

    fireEvent.change(screen.getByLabelText('ІМ’Я'), { target: { value: 'Олена Іваненко' } });

    expect(container).toHaveTextContent('ОІ');
  });

  it('відхиляє зображення більше 2 МБ', () => {
    const { container } = setup();
    const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });

    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [big] } });

    expect(screen.getByRole('alert')).toHaveTextContent('Файл завеликий (максимум 2 МБ)');
  });

  it('завантажує невелике зображення як аватар', async () => {
    const { container } = setup();
    const small = new File(['abc'], 'me.png', { type: 'image/png' });

    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [small] } });

    await waitFor(() =>
      expect(container.querySelector('img').getAttribute('src')).toContain('data:image/png')
    );
  });

  it('вибір без файлу нічого не змінює', () => {
    const { container } = setup();

    fireEvent.change(container.querySelector('input[type="file"]'), { target: { files: [] } });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('кнопка «Скасувати», хрестик і клік по фону закривають вікно', () => {
    const { onClose } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    fireEvent.mouseDown(screen.getByRole('dialog').parentElement);

    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('клік усередині вікна його не закриває', () => {
    const { onClose } = setup();

    fireEvent.mouseDown(screen.getByRole('dialog'));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('англійською використовує англійські підписи', () => {
    setup({}, { language: 'en' });

    expect(screen.getByRole('dialog', { name: 'Edit profile' })).toBeInTheDocument();
    expect(screen.getByLabelText('USERNAME')).toBeInTheDocument();
  });
});

import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithRouter } from '../../../test/utils';
import CreateCollectionModal from './CreateCollectionModal';

const setup = (onCreate = vi.fn().mockResolvedValue({})) => {
  const onClose = vi.fn();
  renderWithRouter(<CreateCollectionModal onCreate={onCreate} onClose={onClose} />);
  return { onCreate, onClose };
};

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Нова добірка' }));
const typeTitle = (value) =>
  fireEvent.change(screen.getByLabelText('НАЗВА ДОБІРКИ'), { target: { value } });

describe('CreateCollectionModal', () => {
  it('показує заголовок і поле назви', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Створити добірку' })).toBeInTheDocument();
    expect(screen.getByLabelText('НАЗВА ДОБІРКИ')).toBeInTheDocument();
  });

  it('не відправляє порожню назву й показує помилку', () => {
    const { onCreate } = setup();

    typeTitle('   ');
    submit();

    expect(screen.getByRole('alert')).toHaveTextContent('Вкажіть назву добірки');
    expect(onCreate).not.toHaveBeenCalled();
  });

  it('створює добірку з обрізаною назвою і закривається', async () => {
    const { onCreate, onClose } = setup();

    typeTitle('  Вечір з друзями  ');
    submit();

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(onCreate).toHaveBeenCalledWith('Вечір з друзями');
  });

  it('помилку сервера (дубль назви) показує у формі й лишається відкритою', async () => {
    const duplicate = Object.assign(new Error('Добірка з такою назвою вже існує'), { status: 409 });
    const { onClose } = setup(vi.fn().mockRejectedValue(duplicate));

    typeTitle('Дубль');
    submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Добірка з такою назвою вже існує');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Нова добірка' })).toBeEnabled();
  });

  it('під час збереження кнопка заблокована', async () => {
    setup(vi.fn(() => new Promise(() => {})));

    typeTitle('Назва');
    submit();

    expect(await screen.findByRole('button', { name: 'Збереження…' })).toBeDisabled();
  });

  it('введення тексту ховає попередню помилку', () => {
    setup();
    submit();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    typeTitle('А');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('кнопка «Скасувати» закриває вікно', () => {
    const { onClose } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Скасувати' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies } from '../../../test/fixtures';
import { renderWithRouter } from '../../../test/utils';
import CollectionDrawer from './CollectionDrawer';

const setup = (props = {}, options) => {
  const handlers = { onAdd: vi.fn().mockResolvedValue(true), onCreate: vi.fn(), onClose: vi.fn() };
  renderWithRouter(
    <CollectionDrawer movie={movies[0]} collections={collections} {...handlers} {...props} />,
    options
  );
  return handlers;
};

describe('CollectionDrawer', () => {
  it('показує назву фільму та добірки', () => {
    setup();

    expect(screen.getByRole('heading', { name: 'Додати фільм' })).toBeInTheDocument();
    expect(screen.getByText('Dune: Part Two')).toBeInTheDocument();
    expect(screen.getByText(/Вечір хорорів/)).toBeInTheDocument();
    expect(screen.getByText(/Затишна осінь/)).toBeInTheDocument();
  });

  it('добірка, де фільм уже є, заблокована та має позначку', () => {
    setup();

    expect(screen.getByText(/Вечір хорорів/).closest('button')).toBeDisabled();
    expect(screen.getByText('✓ Вже в добірці')).toBeInTheDocument();
    expect(screen.getByText(/Затишна осінь/).closest('button')).toBeEnabled();
  });

  it('після успішного додавання викликає onAdd і закривається', async () => {
    const { onAdd, onClose } = setup();

    fireEvent.click(screen.getByText(/Затишна осінь/));

    expect(onAdd).toHaveBeenCalledWith('c2');
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('якщо додати не вдалося, панель лишається відкритою', async () => {
    const onAdd = vi.fn().mockResolvedValue(false);
    const { onClose } = setup({ onAdd });

    fireEvent.click(screen.getByText(/Затишна осінь/));

    await waitFor(() => expect(onAdd).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.getByText(/Затишна осінь/).closest('button')).toBeEnabled());
  });

  it('якщо добірок немає, показує підказку', () => {
    setup({ collections: [] });
    expect(screen.getByText('У тебе ще немає добірок')).toBeInTheDocument();
  });

  it('кнопка «Нова добірка» викликає onCreate', () => {
    const { onCreate } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Нова добірка/ }));

    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it('закривається хрестиком і кліком по затемненню, але не кліком усередині', () => {
    const { onClose } = setup();

    fireEvent.click(screen.getByRole('heading', { name: 'Додати фільм' }));
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('complementary').parentElement);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('англійською використовує англійські підписи', () => {
    setup({}, { language: 'en' });
    expect(screen.getByRole('heading', { name: 'Add movie' })).toBeInTheDocument();
  });
});

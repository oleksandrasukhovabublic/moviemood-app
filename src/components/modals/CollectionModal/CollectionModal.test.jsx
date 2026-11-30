import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { collections, movies } from '../../../test/fixtures';
import { renderWithRouter } from '../../../test/utils';
import CollectionModal from './CollectionModal';

const setup = (props = {}, options) => {
  const handlers = { onAdd: vi.fn().mockResolvedValue(true), onCreate: vi.fn(), onClose: vi.fn() };
  renderWithRouter(
    <CollectionModal movie={movies[0]} collections={collections} {...handlers} {...props} />,
    options
  );
  return handlers;
};

describe('CollectionModal', () => {
  it('показує список добірок у діалозі', () => {
    setup();

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Додати до добірки' })).toBeInTheDocument();
    expect(screen.getByText(/Вечір хорорів/)).toBeInTheDocument();
  });

  it('добірка з цим фільмом заблокована та позначена', () => {
    setup();

    expect(screen.getByText(/Вечір хорорів/).closest('button')).toBeDisabled();
    expect(screen.getByText('✓ Вже в добірці')).toBeInTheDocument();
  });

  it('додає фільм у добірку і закривається', async () => {
    const { onAdd, onClose } = setup();

    fireEvent.click(screen.getByText(/Затишна осінь/));

    expect(onAdd).toHaveBeenCalledWith('c2');
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it('якщо додати не вдалося, вікно лишається відкритим', async () => {
    const onAdd = vi.fn().mockResolvedValue(false);
    const { onClose } = setup({ onAdd });

    fireEvent.click(screen.getByText(/Затишна осінь/));

    await waitFor(() => expect(onAdd).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('без добірок показує підказку, а кнопка створення викликає onCreate', () => {
    const { onCreate } = setup({ collections: [] });

    expect(screen.getByText('У тебе ще немає добірок')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Нова добірка/ }));
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it('англійською використовує англійські підписи', () => {
    setup({}, { language: 'en' });
    expect(screen.getByRole('heading', { name: 'Add to collection' })).toBeInTheDocument();
  });
});

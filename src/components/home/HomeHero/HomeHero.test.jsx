import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../../test/fixtures';
import HomeHero from './HomeHero';

const setup = (props = {}) => {
  const handlers = { onOpenMovie: vi.fn(), onOpenCatalog: vi.fn() };
  render(<HomeHero featured={movies[0]} language="ua" {...handlers} {...props} />);
  return handlers;
};

describe('HomeHero', () => {
  it('гостя вітає загальним привітанням', () => {
    setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Ласкаво просимо до MovieMood!'
    );
  });

  it('авторизованого вітає за імʼям (перше слово)', () => {
    setup({ userName: 'Саша Коваль' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('З поверненням, Саша!');
  });

  it('англійською вітає англійською', () => {
    setup({ language: 'en', userName: 'Alex Smith' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Welcome back, Alex!');
  });

  it('показує рекомендацію дня з українською назвою', () => {
    setup();
    expect(screen.getByText('Паралельні життя')).toBeInTheDocument();
    expect(screen.getByText('РЕКОМЕНДАЦІЯ ДНЯ')).toBeInTheDocument();
  });

  it('кнопка «Продовжити трейлер» відкриває рекомендований фільм', () => {
    const { onOpenMovie } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Продовжити трейлер/ }));

    expect(onOpenMovie).toHaveBeenCalledWith(movies[0]);
  });

  it('кнопка «Дивитися каталог» відкриває каталог', () => {
    const { onOpenCatalog } = setup();

    fireEvent.click(screen.getByRole('button', { name: 'Дивитися каталог' }));

    expect(onOpenCatalog).toHaveBeenCalledTimes(1);
  });

  it('без рекомендованого фільму показує бренд і не падає по кліку', () => {
    const { onOpenMovie } = setup({ featured: undefined });

    expect(screen.getAllByText('MovieMood').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Продовжити трейлер/ }));
    expect(onOpenMovie).not.toHaveBeenCalled();
  });
});

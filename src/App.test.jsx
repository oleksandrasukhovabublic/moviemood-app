import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { user } from './test/fixtures';
import { reply } from './test/mockFetch';
import { renderApp } from './test/utils';

// Інтеграційні тести: справжній App з усіма провайдерами, підмінено лише fetch.
const userMenuName = 'Меню користувача';

describe('App', () => {
  it('гість бачить головну сторінку з привітанням і кнопкою «Увійти»', async () => {
    renderApp();

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Ласкаво просимо до MovieMood!'
    );
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeInTheDocument();
    expect(await screen.findAllByRole('heading', { name: 'Паралельні життя' })).not.toHaveLength(0);
  });

  it('збережена сесія відновлюється: користувач одразу авторизований', async () => {
    renderApp({ token: true });

    expect(await screen.findByRole('button', { name: userMenuName })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('З поверненням, Саша!');
    expect(screen.queryByRole('button', { name: 'Увійти' })).not.toBeInTheDocument();
  });

  it('поки перевіряється сесія, показується завантаження', () => {
    renderApp({ token: true, routes: { 'GET /auth/me': () => new Promise(() => {}) } });

    expect(screen.getByText('Завантаження…')).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
  });

  it('недійсний токен: користувач стає гостем', async () => {
    renderApp({
      token: true,
      routes: { 'GET /auth/me': reply(401, { message: 'Необхідна авторизація' }) },
    });

    expect(await screen.findByRole('button', { name: 'Увійти' })).toBeInTheDocument();
  });

  it('перемикач теми змінює атрибут data-theme і зберігає вибір', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1 });
    expect(document.documentElement.dataset.theme).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Увімкнути світлу тему' }));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem('moviemood-theme')).toBe('"light"');
  });

  it('гість на /profile: його перекидає на головну й відкривається вікно входу', async () => {
    renderApp({ route: '/profile' });

    expect(await screen.findByRole('dialog', { name: 'Раді бачити знову' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ласкаво просимо');
    expect(screen.getByText('Увійди, щоб користуватися цією функцією')).toBeInTheDocument();
  });

  it('після входу з вікна гостя повертає на /profile', async () => {
    renderApp({
      route: '/profile',
      routes: { 'POST /auth/login': { token: 'new-token', user } },
    });

    await screen.findByRole('dialog', { name: 'Раді бачити знову' });
    fireEvent.change(screen.getByPlaceholderText('name@example.com'), {
      target: { value: 'demo@moviemood.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'demo1234' } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Увійти' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Саша Коваль' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.localStorage.getItem('moviemood-token')).toBe('new-token');
  });

  it('авторизований користувач бачить /profile із вкладками', async () => {
    renderApp({ route: '/profile', token: true });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Саша Коваль' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });

  it('вихід із профілю веде на головну, не відкриваючи вікно входу', async () => {
    renderApp({ route: '/profile', token: true, routes: { 'POST /auth/logout': reply(204) } });
    await screen.findByRole('heading', { level: 1, name: 'Саша Коваль' });

    fireEvent.click(screen.getByRole('button', { name: userMenuName }));
    fireEvent.click(screen.getByRole('button', { name: /↗ Вийти/ }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Увійти' })).toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ласкаво просимо');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Ви вийшли з акаунта')).toBeInTheDocument();
    expect(window.localStorage.getItem('moviemood-token')).toBeNull();
  });

  it('«Редагувати» у профілі відкриває вікно редагування', async () => {
    renderApp({ route: '/profile', token: true });
    await screen.findByRole('heading', { level: 1, name: 'Саша Коваль' });

    fireEvent.click(screen.getByRole('button', { name: 'Редагувати' }));

    expect(screen.getByRole('dialog', { name: 'Редагувати профіль' })).toBeInTheDocument();
  });

  it('невідома адреса показує сторінку 404', async () => {
    renderApp({ route: '/nothing-here' });

    expect(
      await screen.findByRole('heading', { name: 'Сторінку не знайдено' })
    ).toBeInTheDocument();
  });

  it('клік по картці фільму відкриває його сторінку', async () => {
    renderApp();
    const posters = await screen.findAllByAltText('Постер фільму Паралельні життя');

    fireEvent.click(posters[0]);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Паралельні життя' })
    ).toBeInTheDocument();
  });

  it('гість при спробі вподобати фільм бачить вікно входу', async () => {
    renderApp();
    const [favoriteButton] = await screen.findAllByTitle('Улюблене');

    fireEvent.click(favoriteButton);

    expect(await screen.findByRole('dialog', { name: 'Раді бачити знову' })).toBeInTheDocument();
  });

  it('авторизований користувач додає фільм в улюблені й бачить повідомлення', async () => {
    renderApp({ token: true, routes: { 'POST /favorites/1': [1] } });
    const buttons = await screen.findAllByTitle('Улюблене');

    fireEvent.click(buttons[0]);

    expect(await screen.findByText('Додано до улюблених')).toBeInTheDocument();
  });

  it('каталог відкривається за адресою /catalog', async () => {
    renderApp({ route: '/catalog' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Каталог фільмів' })
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('article').length).toBeGreaterThan(0));
  });

  it('перемикання мови змінює інтерфейс на англійську', async () => {
    renderApp();
    await screen.findByRole('heading', { level: 1 });

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Welcome to MovieMood!');
  });
});

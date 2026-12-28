import { describe, expect, it } from 'vitest';
import { getErrorMessage } from './getErrorMessage';

// t повертає ключ, тому легко перевірити, який переклад вибрано
const t = (key) => key;
const error = (status, message = '') => Object.assign(new Error(message), { status });

describe('getErrorMessage', () => {
  it('повертає порожній рядок, якщо помилки немає', () => {
    expect(getErrorMessage(null, t)).toBe('');
  });

  it('статус 0 — немає зв’язку із сервером', () => {
    expect(getErrorMessage(error(0), t)).toBe('errors.network');
  });

  it('401 із повідомленням про логін — невірні дані входу', () => {
    expect(getErrorMessage(error(401, 'Невірний email або пароль'), t)).toBe(
      'auth.invalidCredentials'
    );
  });

  it('401 «Необхідна авторизація» — потрібно увійти', () => {
    expect(getErrorMessage(error(401, 'Необхідна авторизація'), t)).toBe('errors.unauthorized');
  });

  it('404 — нічого не знайдено', () => {
    expect(getErrorMessage(error(404), t)).toBe('errors.notFound');
  });

  it('409 розрізняє зайнятий email і дубль назви добірки', () => {
    expect(getErrorMessage(error(409, 'Користувач з таким email вже існує'), t)).toBe(
      'auth.emailTaken'
    );
    expect(getErrorMessage(error(409, 'Добірка з такою назвою вже існує'), t)).toBe(
      'collections.exists'
    );
  });

  it('для інших помилок повертає текст сервера або загальне повідомлення', () => {
    expect(getErrorMessage(error(500, 'Boom'), t)).toBe('Boom');
    expect(getErrorMessage(error(500, ''), t)).toBe('errors.generic');
  });
});

import { describe, expect, it } from 'vitest';
import { EMAIL_PATTERN } from './constants';
import { validateLogin, validateRegister } from './validators';

describe('EMAIL_PATTERN', () => {
  it('приймає коректні та відхиляє некоректні адреси', () => {
    expect(EMAIL_PATTERN.test('name@example.com')).toBe(true);
    expect(EMAIL_PATTERN.test('name@example')).toBe(false);
    expect(EMAIL_PATTERN.test('name example.com')).toBe(false);
  });
});

describe('validateLogin', () => {
  it('для коректних даних повертає порожній об’єкт', () => {
    expect(validateLogin({ email: 'a@b.com', password: 'x' })).toEqual({});
  });

  it('повертає ключі перекладу для помилок', () => {
    expect(validateLogin({ email: 'bad', password: '' })).toEqual({
      email: 'auth.emailInvalid',
      password: 'auth.passwordRequired',
    });
  });
});

describe('validateRegister', () => {
  const valid = { name: 'Іван', email: 'a@b.com', password: 'secret1', confirmPassword: 'secret1' };

  it('коректна форма не має помилок', () => {
    expect(validateRegister(valid)).toEqual({});
  });

  it('перевіряє імʼя, email, довжину пароля та збіг паролів', () => {
    const errors = validateRegister({
      name: '  ',
      email: 'bad',
      password: '123',
      confirmPassword: '124',
    });
    expect(errors).toEqual({
      name: 'auth.nameRequired',
      email: 'auth.emailInvalid',
      password: 'auth.passwordShort',
      confirmPassword: 'auth.passwordMismatch',
    });
  });
});

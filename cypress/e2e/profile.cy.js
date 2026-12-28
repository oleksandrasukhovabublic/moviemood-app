// Потрібен запущений бекенд: npm run server
describe('Protected /profile E2E Tests', () => {
  const userMenu = 'header button[aria-label="Меню користувача"]';

  it('гостя перекидає на головну і відкриває вікно входу', () => {
    cy.visit('/profile');
    cy.location('pathname').should('eq', '/');
    cy.get('[role="dialog"]').should('exist');
  });

  it('після входу повертає на /profile', () => {
    cy.visit('/profile');
    cy.get('input[name="email"]').type('demo@moviemood.com');
    cy.get('input[name="password"]').type('demo1234');
    cy.get('form button[type="submit"]').click();
    cy.location('pathname').should('eq', '/profile');
    cy.contains('Саша Коваль').should('exist');
  });

  it('якщо вікно закрити без входу, користувач лишається на головній', () => {
    cy.visit('/profile');
    cy.get('[role="dialog"] button[aria-label="Закрити"]').click();
    cy.get('[role="dialog"]').should('not.exist');
    cy.location('pathname').should('eq', '/');
  });

  it('авторизований користувач бачить профіль', () => {
    cy.loginByApi();
    cy.visit('/profile');
    cy.location('pathname').should('eq', '/profile');
    cy.contains('Саша Коваль').should('exist');
  });

  it('сесія зберігається після перезавантаження сторінки /profile', () => {
    cy.loginByApi();
    cy.visit('/profile');
    cy.reload();
    cy.location('pathname').should('eq', '/profile');
    cy.get(userMenu).should('exist');
  });

  it('після виходу з профілю вікно входу не відкривається', () => {
    cy.loginByApi();
    cy.visit('/profile');
    cy.get(userMenu).click();
    cy.contains('button', 'Вийти').click();
    cy.location('pathname').should('eq', '/');
    cy.get('[role="dialog"]').should('not.exist');
  });

  describe('редагування профілю', () => {
    // перше поле input у вікні — вибір файлу (аватар), тому беремо лише текстові поля
    const textInputs = '[role="dialog"] input:not([type="file"])';

    beforeEach(() => {
      cy.registerByApi({ name: 'Іван Петренко' });
      cy.visit('/profile');
      cy.contains('button', 'Редагувати').click();
    });

    it('зберігає нове імʼя, показує повідомлення й не втрачає його після перезавантаження', () => {
      cy.get(textInputs).first().clear().type('Олена Нова');
      cy.get('[role="dialog"] textarea').clear().type('Люблю фантастику');
      cy.contains('[role="dialog"] button', 'Зберегти').click();

      cy.shouldToast('Профіль оновлено');
      cy.get('[role="dialog"]').should('not.exist');
      cy.contains('Олена Нова').should('exist');

      cy.reload();
      cy.contains('Олена Нова').should('exist');
      cy.contains('Люблю фантастику').should('exist');
    });

    it('не дозволяє зберегти порожнє імʼя', () => {
      cy.get(textInputs).first().clear();
      cy.contains('[role="dialog"] button', 'Зберегти').click();

      cy.get('[role="dialog"] [role="alert"]').should('contain', 'Вкажіть');
      cy.get('[role="dialog"]').should('exist');
    });

    it('кнопка «Скасувати» закриває вікно без збереження', () => {
      cy.get(textInputs).first().clear().type('Не збережеться');
      cy.contains('[role="dialog"] button', 'Скасувати').click();

      cy.get('[role="dialog"]').should('not.exist');
      cy.contains('Іван Петренко').should('exist');
    });
  });
});

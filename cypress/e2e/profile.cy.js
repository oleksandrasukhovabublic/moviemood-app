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
});

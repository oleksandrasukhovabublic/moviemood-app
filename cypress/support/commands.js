// Вхід через API (швидше, ніж через форму): отримуємо токен від бекенду й кладемо його
// в localStorage так само, як це робить сам застосунок. Потрібен запущений бекенд (npm run server).
Cypress.Commands.add('loginByApi', (email = 'demo@moviemood.com', password = 'demo1234') => {
  cy.request('POST', 'http://localhost:3001/api/auth/login', { email, password }).then(
    ({ body }) => {
      window.localStorage.setItem('moviemood-token', body.token);
    }
  );
});

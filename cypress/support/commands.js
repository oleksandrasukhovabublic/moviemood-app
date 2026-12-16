// Власні команди Cypress. Їх можна викликати в тестах так само, як cy.visit() чи cy.get().
// Усі команди, що працюють із бекендом, потребують запущеного сервера (npm run e2e робить це сам).

const API_URL = 'http://localhost:3001/api';
const TOKEN_KEY = 'moviemood-token';

// Вхід через API (швидше, ніж через форму): отримуємо токен від бекенду й кладемо його
// в localStorage так само, як це робить сам застосунок.
// Увага: це демо-акаунт, спільний для всіх. Щоб тест не псував чужі дані, краще користуватися
// cy.registerByApi() — він створює окремого користувача.
Cypress.Commands.add('loginByApi', (email = 'demo@moviemood.com', password = 'demo1234') => {
  cy.request('POST', `${API_URL}/auth/login`, { email, password }).then(({ body }) => {
    window.localStorage.setItem(TOKEN_KEY, body.token);
  });
});

// Реєструє НОВОГО користувача через API і одразу «входить» ним.
// Кожен тест отримує чистий акаунт без улюблених і добірок, тому тести не залежать один від одного.
let counter = 0;
Cypress.Commands.add('registerByApi', (overrides = {}) => {
  counter += 1;
  const user = {
    name: 'Тест Користувач',
    email: `e2e.${Date.now()}.${counter}@test.com`,
    password: 'secret123',
    ...overrides,
  };

  cy.request('POST', `${API_URL}/auth/register`, user).then(({ body }) => {
    window.localStorage.setItem(TOKEN_KEY, body.token);
  });

  return cy.wrap(user);
});

// Перевіряє, що серед спливаючих повідомлень є потрібне (role="status" — контейнер Toast)
Cypress.Commands.add('shouldToast', (text) => {
  cy.get('[role="status"]').should('contain', text);
});

// Виставляє значення повзунка <input type="range">. React слухає подію input, тому звичайне
// .type() чи .invoke('val') не підходять: потрібно викликати «рідний» setter і відправити подію.
Cypress.Commands.add('setRange', { prevSubject: 'element' }, (subject, value) => {
  cy.window().then((win) => {
    const input = subject[0];
    const setter = Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value').set;
    setter.call(input, String(value));
    input.dispatchEvent(new win.Event('input', { bubbles: true }));
    input.dispatchEvent(new win.Event('change', { bubbles: true }));
  });
});

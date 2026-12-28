// E2E зі «стабами» мережі (cy.intercept): підміняємо відповіді бекенду й перевіряємо, як поводиться
// ЛИШЕ фронтенд. Так відтворюються ситуації, яких важко домогтися на справжньому сервері.
describe('Робота фронтенду з відповідями сервера', () => {
  it('показує фільми з фікстури замість справжніх даних (повна підміна API)', () => {
    cy.intercept('GET', '/api/movies*', { fixture: 'movies.json' }).as('movies');
    cy.visit('/catalog');
    cy.wait('@movies');

    cy.get('main article').should('have.length', 2);
    cy.contains('h3', 'Тестовий фільм A').should('exist');
    cy.contains('h3', 'Тестовий фільм B').should('exist');
    cy.contains('span', 'Знайдено').find('strong').should('have.text', '2');
  });

  it('показує індикатор завантаження, поки сервер відповідає повільно', () => {
    // delay: відповідь приходить через 1 секунду (фікстура, бо так стабільніше за затримку справжнього сервера)
    cy.intercept('GET', '/api/movies*', { fixture: 'movies.json', delay: 1000 });
    cy.visit('/catalog');

    cy.contains('Завантаження').should('exist');
    cy.get('main article').should('have.length', 2);
    cy.contains('Завантаження').should('not.exist');
  });

  it('при помилці 500 показує повідомлення, а кнопка «Спробувати ще раз» перезавантажує каталог', () => {
    let serverBroken = true;
    cy.intercept('GET', '/api/movies*', (req) => {
      if (serverBroken) {
        req.reply({ statusCode: 500, body: { message: 'Помилка сервера' } });
      } else {
        req.continue(); // «лагодимо сервер»: далі запити йдуть на справжній бекенд
      }
    }).as('movies');
    cy.visit('/catalog');
    cy.wait('@movies');

    cy.contains('Не вдалося завантажити каталог').should('exist');
    cy.get('main article').should('not.exist');

    cy.then(() => {
      serverBroken = false;
    });
    cy.contains('button', 'Спробувати ще раз').click();
    cy.get('main article').should('have.length', 10);
    cy.contains('Не вдалося завантажити каталог').should('not.exist');
  });

  it('якщо сервер відхилив токен (401), користувача виводить з акаунта з повідомленням', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        win.localStorage.setItem('moviemood-token', 'fake-expired-token');
      },
    });

    cy.shouldToast('Сесія закінчилась');
    cy.contains('header button', 'Увійти').should('exist');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('moviemood-token')).to.be.null;
    });
  });

  it('сторінка неіснуючого фільму (404 від сервера) показує сторінку 404', () => {
    cy.intercept(
      { method: 'GET', pathname: '/api/movies/5' },
      { statusCode: 404, body: { message: 'Фільм не знайдено' } }
    );
    cy.visit('/movie/5');
    cy.contains('Сторінку не знайдено').should('exist');
  });
});

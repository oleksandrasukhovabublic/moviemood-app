// E2E: головна сторінка. Потрібен запущений бекенд (npm run e2e або npm run dev:all)
describe('Головна сторінка', () => {
  it('показує шапку, меню, вітання гостя й футер', () => {
    cy.visit('/');
    cy.get('header').should('exist');
    cy.get('header nav').should('contain', 'Каталог').and('contain', 'Профіль');
    cy.get('h1').should('contain', 'Ласкаво просимо');
    cy.get('footer').should('contain', 'MovieMood');
  });

  it('вітає авторизованого користувача на ім’я', () => {
    cy.registerByApi({ name: 'Олена Тестова' });
    cy.visit('/');
    cy.get('h1').should('contain', 'З поверненням, Олена');
  });

  it('вибір настрою змінює активну картку й надсилає новий запит рекомендацій', () => {
    cy.visit('/');
    cy.get('main article').should('have.length.greaterThan', 0);
    // після першого завантаження; без заголовків кешу, щоб сервер не відповів 304
    cy.intercept('GET', '/api/movies/recommendations*', (req) => {
      delete req.headers['if-none-match'];
      delete req.headers['if-modified-since'];
    }).as('recommendations');

    cy.contains('button', 'Обрати настрій')
      .as('firstMood')
      .should('have.attr', 'aria-pressed', 'false');
    cy.get('@firstMood').click().should('have.attr', 'aria-pressed', 'true');

    cy.wait('@recommendations').then(({ request, response }) => {
      expect(request.url).to.include('mood=');
      expect(response.statusCode).to.eq(200);
    });
  });

  it('показує рекомендації з відсотком збігу', () => {
    cy.visit('/');
    cy.get('main article').should('have.length.greaterThan', 0);
    cy.contains('збіг').should('exist');
  });

  it('кнопка «Увесь каталог» веде в каталог', () => {
    cy.visit('/');
    cy.contains('button', 'Увесь каталог').click();
    cy.location('pathname').should('eq', '/catalog');
  });
});

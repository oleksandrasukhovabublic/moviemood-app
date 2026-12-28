// E2E: каталог. Пошук і фільтри працюють на сервері, тому тести перевіряють зв’язку «інтерфейс → API → інтерфейс».
// Дані фільмів зафіксовані в server/src/data/movies.js, звідси й очікувані числа.
describe('Каталог: пошук, фільтри, сортування', () => {
  const cards = 'main article';
  const search = 'input[placeholder="Пошук фільмів"]';
  const found = () => cy.contains('span', 'Знайдено').find('strong');

  beforeEach(() => {
    cy.visit('/catalog');
    cy.get(cards).should('have.length', 10);
  });

  it('показує всі 10 фільмів і лічильник «Знайдено»', () => {
    cy.contains('h1', 'Каталог фільмів').should('exist');
    found().should('have.text', '10');
  });

  it('шукає фільм за англійською назвою', () => {
    cy.get(search).type('Dune');
    cy.get(cards).should('have.length', 1).and('contain', 'Паралельні життя');
    found().should('have.text', '1');
  });

  it('шукає фільм за українською назвою', () => {
    cy.get(search).type('Опівнічна');
    cy.get(cards).should('have.length', 1).and('contain', 'Опівнічна частота');
  });

  it('показує порожній стан, якщо нічого не знайдено', () => {
    cy.get(search).type('zzzzzz');
    cy.contains('Нічого не знайдено').should('exist');
    cy.get(cards).should('not.exist');
    found().should('have.text', '0');
  });

  it('фільтр за жанром', () => {
    cy.get('#genre').select('Sci-Fi');
    cy.get(cards).should('have.length', 4);
    found().should('have.text', '4');
  });

  it('фільтр за настроєм підсвічує кнопку й залишає потрібні фільми', () => {
    cy.contains('button', 'Релакс').click().should('have.attr', 'aria-pressed', 'true');
    cy.get(cards).should('have.length', 4);
  });

  it('фільтри працюють разом: жанр «Drama» + настрій «Легкий» дають один фільм', () => {
    cy.get('#genre').select('Drama');
    cy.contains('button', 'Легкий').click();
    cy.get(cards).should('have.length', 1).and('contain', 'Розколоте небо');
  });

  it('повзунок рейтингу відсікає фільми з низькою оцінкою', () => {
    cy.contains('label', 'РЕЙТИНГ').find('input').setRange(8.5);
    cy.contains('label', 'РЕЙТИНГ').find('strong').should('have.text', '8.5+');
    cy.get(cards).should('have.length', 5);
  });

  it('сортування за рейтингом і за роком змінює порядок карток', () => {
    cy.get(cards).first().should('contain', 'Опівнічна частота'); // за популярністю

    cy.get('#sort').select('rating');
    cy.get(cards).first().should('contain', 'Протокол «Шторм»'); // 8.9

    cy.get('#sort').select('year');
    cy.get(cards).first().should('contain', 'Паралельні життя'); // 2024
  });

  it('фронтенд відправляє фільтр на бекенд, а бекенд відповідає кодом 200', () => {
    // створюємо ПІСЛЯ першого завантаження; прибираємо заголовки кешу, щоб сервер не відповів 304
    cy.intercept('GET', '/api/movies*', (req) => {
      delete req.headers['if-none-match'];
      delete req.headers['if-modified-since'];
    }).as('filtered');

    cy.get('#genre').select('Sci-Fi');

    cy.wait('@filtered').then(({ request, response }) => {
      expect(request.url).to.include('genre=Sci-Fi');
      expect(response.statusCode).to.eq(200);
      expect(response.body).to.have.length(4);
    });
  });

  it('клік по постеру відкриває сторінку фільму', () => {
    cy.get(cards).first().find('[role="button"]').first().click();
    cy.location('pathname').should('eq', '/movie/10');
    cy.get('h1').should('contain', 'Опівнічна частота');
  });
});

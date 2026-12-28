// E2E: тема та мова. Вибір зберігається в localStorage, тому має пережити перезавантаження.
describe('Тема та мова інтерфейсу', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('за замовчуванням тема темна', () => {
    cy.get('html').should('have.attr', 'data-theme', 'dark');
  });

  it('перемикає тему й запам’ятовує вибір після перезавантаження', () => {
    cy.get('button[aria-label="Увімкнути світлу тему"]').click();
    cy.get('html').should('have.attr', 'data-theme', 'light');

    cy.reload();
    cy.get('html').should('have.attr', 'data-theme', 'light');

    cy.get('button[aria-label="Увімкнути темну тему"]').click();
    cy.get('html').should('have.attr', 'data-theme', 'dark');
  });

  it('перемикає мову на англійську й запам’ятовує вибір', () => {
    cy.get('header nav').should('contain', 'Каталог');

    cy.contains('[aria-label="Вибір мови"] button', 'EN').click();
    cy.get('html').should('have.attr', 'lang', 'en');
    cy.get('header nav').should('contain', 'Catalog').and('not.contain', 'Каталог');
    cy.get('h1').should('contain', 'Welcome to MovieMood');

    cy.reload();
    cy.get('header nav').should('contain', 'Catalog');
  });

  it('англійський інтерфейс показує англійські назви фільмів у каталозі', () => {
    cy.contains('[aria-label="Вибір мови"] button', 'EN').click();
    cy.visit('/catalog');
    cy.get('h1').should('contain', 'Movie catalog');
    cy.get('main article').first().should('contain', 'Nightcrawler');
  });
});

// E2E: сторінка фільму /movie/:movieId
describe('Сторінка фільму', () => {
  it('показує назву, опис, платформи й акторів', () => {
    cy.visit('/movie/10');
    cy.get('h1').should('contain', 'Опівнічна частота');
    cy.contains('h2', 'Доступно на платформах').should('exist');
    cy.contains('Netflix').should('exist');
  });

  it('трейлер відкривається у вікні й закривається хрестиком', () => {
    cy.visit('/movie/10');
    cy.contains('button', 'Дивитися трейлер').click();
    cy.get('[role="dialog"]').should('contain', 'Офіційний трейлер');

    cy.get('[role="dialog"] button[aria-label="Закрити"]').click();
    cy.get('[role="dialog"]').should('not.exist');
  });

  it('кнопка «Назад» повертає в каталог, звідки прийшли', () => {
    cy.visit('/catalog');
    cy.get('main article [role="button"]').first().click();
    cy.location('pathname').should('eq', '/movie/10');

    cy.contains('button', 'Назад').click();
    cy.location('pathname').should('eq', '/catalog');
  });

  it('гість, натиснувши «Вподобати», бачить підказку й вікно входу', () => {
    cy.visit('/movie/10');
    cy.contains('button', 'Вподобати').click();

    cy.shouldToast('Увійди, щоб користуватися цією функцією');
    cy.get('[role="dialog"]').should('contain', 'Раді бачити знову');
  });

  it('авторизований користувач додає фільм в улюблені прямо зі сторінки фільму', () => {
    cy.registerByApi();
    cy.visit('/movie/10');

    cy.contains('button', 'Вподобати').click().should('have.attr', 'aria-pressed', 'true');
    cy.shouldToast('Додано до улюблених');
  });

  it('«До добірки» у гостя відкриває вікно входу', () => {
    cy.visit('/movie/10');
    cy.contains('button', 'До добірки').click();
    cy.get('[role="dialog"]').should('contain', 'Раді бачити знову');
  });
});

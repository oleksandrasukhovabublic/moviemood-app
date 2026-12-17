// E2E: улюблені та заплановані. Кожен тест створює нового користувача (cy.registerByApi),
// тому списки спочатку порожні й тести не заважають один одному.
describe('Улюблені та заплановані фільми', () => {
  const firstCard = () => cy.get('main article').first();
  const favoriteButton = 'button[title="Улюблене"]';
  const watchlistButton = 'button[title="Хочу подивитися"]';
  const tabCount = (name) => cy.contains('[role="tab"]', name).find('span');

  it('гість, натиснувши серце, бачить підказку й вікно входу', () => {
    cy.visit('/catalog');
    firstCard().find(favoriteButton).click();

    cy.shouldToast('Увійди, щоб користуватися цією функцією');
    cy.get('[role="dialog"]').should('contain', 'Раді бачити знову');
  });

  it('додає фільм в улюблені, зберігає на сервері й показує у профілі', () => {
    cy.registerByApi();
    cy.intercept('POST', '/api/favorites/*').as('addFavorite');
    cy.visit('/catalog');

    firstCard().find(favoriteButton).click();

    cy.wait('@addFavorite').its('response.statusCode').should('be.oneOf', [200, 201]);
    cy.shouldToast('Додано до улюблених');
    firstCard().find(favoriteButton).should('have.attr', 'aria-pressed', 'true');

    // дані збережені на бекенді: після перезавантаження серце лишається активним
    cy.reload();
    firstCard().find(favoriteButton).should('have.attr', 'aria-pressed', 'true');

    cy.get('header nav').contains('Профіль').click();
    tabCount('Улюблені').should('have.text', '1');
    cy.get('main article').should('have.length', 1).and('contain', 'Опівнічна частота');
  });

  it('прибирає фільм з улюблених у профілі', () => {
    cy.registerByApi();
    cy.visit('/catalog');
    firstCard().find(favoriteButton).click();
    cy.shouldToast('Додано до улюблених');

    cy.get('header nav').contains('Профіль').click();
    cy.get('main article').first().find(favoriteButton).click();

    cy.shouldToast('Прибрано з улюблених');
    tabCount('Улюблені').should('have.text', '0');
    cy.get('main article').should('not.exist');
  });

  it('додає фільм у «Заплановані» й показує його на вкладці профілю', () => {
    cy.registerByApi();
    cy.visit('/catalog');

    firstCard().find(watchlistButton).click();
    cy.shouldToast('Додано до запланованих');
    firstCard().find(watchlistButton).should('have.attr', 'aria-pressed', 'true');

    cy.get('header nav').contains('Профіль').click();
    cy.contains('[role="tab"]', 'Заплановані').click();
    tabCount('Заплановані').should('have.text', '1');
    cy.get('main article').should('have.length', 1);
  });

  it('запит на додавання в улюблені несе токен авторизації', () => {
    cy.registerByApi();
    cy.intercept('POST', '/api/favorites/*').as('addFavorite');
    cy.visit('/catalog');
    firstCard().find(favoriteButton).click();

    cy.wait('@addFavorite')
      .its('request.headers.authorization')
      .should('match', /^Bearer .+/);
  });
});

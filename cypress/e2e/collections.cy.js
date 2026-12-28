// E2E: добірки (створення, додавання фільму, видалення). Новий користувач для кожного тесту.
describe('Добірки', () => {
  const cards = 'main article';

  const openProfileCollections = () => {
    cy.get('header nav').contains('Профіль').click();
    cy.contains('[role="tab"]', 'Добірки').click();
  };

  it('створює добірку з каталогу й додає в неї фільм', () => {
    cy.registerByApi();
    cy.visit('/catalog');

    cy.contains('button', 'До добірки').click();
    cy.contains('h2', 'Додати фільм').should('exist');
    cy.contains('У тебе ще немає добірок').should('exist');

    cy.contains('button', 'Нова добірка').click();
    cy.get('[role="dialog"] input').type('Вечір з друзями{enter}');
    cy.shouldToast('створено');

    cy.contains('aside button', 'Вечір з друзями').click();
    cy.shouldToast('Фільм додано до добірки');
    cy.contains('h2', 'Додати фільм').should('not.exist');
  });

  it('не дозволяє створити порожню добірку', () => {
    cy.registerByApi();
    cy.visit('/profile');
    cy.contains('[role="tab"]', 'Добірки').click();

    cy.contains('button', 'Нова добірка').click();
    cy.get('[role="dialog"] input').type('   {enter}');
    cy.get('[role="dialog"] [role="alert"]').should('contain', 'Вкажіть назву добірки');
  });

  it('не дозволяє створити дві добірки з однаковою назвою (відповідь сервера 409)', () => {
    cy.registerByApi();
    cy.visit('/profile');
    cy.contains('[role="tab"]', 'Добірки').click();

    cy.contains('button', 'Нова добірка').click();
    cy.get('[role="dialog"] input').type('Дубль{enter}');
    cy.shouldToast('створено');

    cy.contains('button', 'Нова добірка').click();
    cy.get('[role="dialog"] input').type('Дубль{enter}');
    cy.get('[role="dialog"] [role="alert"]').should('contain', 'вже існує');
  });

  it('повний цикл: створити → додати фільм → прибрати фільм → видалити добірку', () => {
    cy.registerByApi();
    cy.visit('/catalog');

    // створюємо добірку й кладемо в неї перший фільм каталогу
    cy.contains('button', 'До добірки').click();
    cy.contains('button', 'Нова добірка').click();
    cy.get('[role="dialog"] input').type('Мій тест{enter}');
    cy.contains('aside button', 'Мій тест').click();
    cy.shouldToast('Фільм додано до добірки');

    // у профілі добірка з’явилася, у ній один фільм
    openProfileCollections();
    cy.contains('article h3', 'Мій тест').click();
    cy.get(cards).should('have.length', 1).and('contain', 'Опівнічна частота');

    // прибираємо фільм з добірки
    cy.contains('button', 'Прибрати').click();
    cy.shouldToast('Фільм прибрано з добірки');
    cy.contains('У цій добірці ще немає фільмів').should('exist');

    // видаляємо добірку; window.confirm Cypress підтверджує автоматично
    cy.on('window:confirm', (text) => {
      expect(text).to.contain('Мій тест');
    });
    cy.contains('button', 'Видалити').click();
    cy.shouldToast('Добірку видалено');
    cy.contains('У тебе ще немає добірок').should('exist');
  });

  it('на сторінці фільму можна додати фільм у добірку', () => {
    cy.registerByApi();
    cy.visit('/movie/10');

    cy.contains('button', 'До добірки').click();
    cy.contains('button', 'Нова добірка').click();
    cy.get('[role="dialog"] input').type('З фільму{enter}');
    cy.get('[role="dialog"]').contains('button', 'З фільму').click();

    cy.shouldToast('Фільм додано до добірки');
  });
});

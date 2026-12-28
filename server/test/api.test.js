import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';

// Змінні оточення треба задати ДО імпорту застосунку: db.js і config читають їх при завантаженні.
// Тести працюють з окремою тимчасовою базою, тож справжні дані не чіпають.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
process.env.DB_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'moviemood-')), 'db.json');

let server;
let baseUrl;

before(async () => {
  const { default: app } = await import('../src/app.js');
  await new Promise((resolve) => {
    server = app.listen(0, resolve); // порт 0 = будь-який вільний
  });
  baseUrl = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

// Допоміжна функція: робить запит і повертає { status, data }
async function request(method, url, { body, token } = {}) {
  const response = await fetch(baseUrl + url, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  return { status: response.status, data: text ? JSON.parse(text) : null };
}

const demo = { email: 'demo@moviemood.com', password: 'demo1234' };
const loginDemo = async () => (await request('POST', '/auth/login', { body: demo })).data.token;

test('health: сервер працює', async () => {
  const { status, data } = await request('GET', '/health');
  assert.equal(status, 200);
  assert.equal(data.status, 'ok');
});

test('реєстрація: валідація, успіх, дублікат email', async () => {
  const user = { name: 'Іван Петров', email: 'ivan@test.com', password: 'secret1' };

  let res = await request('POST', '/auth/register', { body: { ...user, name: '' } });
  assert.equal(res.status, 400);

  res = await request('POST', '/auth/register', { body: { ...user, email: 'not-an-email' } });
  assert.equal(res.status, 400);
  assert.equal(res.data.message, 'Введіть коректний email');

  res = await request('POST', '/auth/register', { body: { ...user, password: '123' } });
  assert.equal(res.status, 400);

  res = await request('POST', '/auth/register', { body: user });
  assert.equal(res.status, 201);
  assert.ok(res.data.token);
  assert.equal(res.data.user.initials, 'ІП');
  assert.equal(res.data.user.handle, '@ivan');
  assert.equal(res.data.user.password, undefined, 'хеш пароля не повинен потрапляти у відповідь');

  res = await request('POST', '/auth/register', { body: { ...user, email: 'IVAN@test.com' } });
  assert.equal(res.status, 409);
  assert.match(res.data.message, /email/);
});

test('вхід: правильний пароль, неправильний пароль, невідомий email', async () => {
  let res = await request('POST', '/auth/login', { body: demo });
  assert.equal(res.status, 200);
  assert.equal(res.data.user.email, demo.email);
  assert.ok(res.data.token);

  res = await request('POST', '/auth/login', { body: { ...demo, password: 'wrong' } });
  assert.equal(res.status, 401);
  assert.equal(res.data.message, 'Невірний email або пароль');

  const unknown = await request('POST', '/auth/login', {
    body: { email: 'nobody@test.com', password: '123456' },
  });
  assert.equal(unknown.status, 401);
  assert.equal(unknown.data.message, res.data.message, 'повідомлення однакові — email не видно');
});

test('захист від підбору пароля: після 5 помилок вхід блокується (429)', async () => {
  const body = { email: 'bruteforce@test.com', password: 'wrong-password' };
  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal((await request('POST', '/auth/login', { body })).status, 401);
  }
  assert.equal((await request('POST', '/auth/login', { body })).status, 429);
});

test('захищені маршрути: без токена, чужий токен, підроблений, прострочений', async () => {
  const unauthorized = 'Необхідна авторизація';

  for (const url of ['/auth/me', '/favorites', '/watchlist', '/watched', '/collections']) {
    const res = await request('GET', url);
    assert.equal(res.status, 401, url);
    assert.equal(res.data.message, unauthorized);
  }
  assert.equal((await request('PATCH', '/profile', { body: { bio: 'x' } })).status, 401);

  assert.equal((await request('GET', '/auth/me', { token: 'a.b.c' })).status, 401);

  const token = await loginDemo();
  const tampered = `${token.slice(0, -3)}abc`; // змінений підпис
  assert.equal((await request('GET', '/auth/me', { token: tampered })).status, 401);

  // токен із правильним підписом, але з минулим терміном дії
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const head = encode({ alg: 'HS256', typ: 'JWT' });
  const body = encode({ sub: 'u1', jti: 'expired', exp: Math.floor(Date.now() / 1000) - 60 });
  const signature = crypto.createHmac('sha256', 'test-secret').update(`${head}.${body}`);
  const expired = `${head}.${body}.${signature.digest('base64url')}`;
  assert.equal((await request('GET', '/auth/me', { token: expired })).status, 401);

  assert.equal((await request('GET', '/auth/me', { token })).status, 200);
});

test('вихід відкликає токен; вихід із недійсним токеном не дає помилки', async () => {
  const token = await loginDemo();
  assert.equal((await request('GET', '/auth/me', { token })).status, 200);

  assert.equal((await request('POST', '/auth/logout', { token })).status, 204);
  assert.equal((await request('GET', '/auth/me', { token })).status, 401);

  assert.equal((await request('POST', '/auth/logout', { token: 'bad.token.here' })).status, 204);
  assert.equal((await request('POST', '/auth/logout')).status, 204);
});

test('фільми: каталог, фільтри, сортування, пошук, один фільм', async () => {
  const all = (await request('GET', '/movies')).data;
  assert.equal(all.length, 10);

  const cozy = (await request('GET', '/movies?mood=cozy&sort=rating')).data;
  assert.ok(cozy.length > 0 && cozy.every((movie) => movie.moods.includes('cozy')));
  const ratings = cozy.map((movie) => movie.rating);
  assert.deepEqual(
    ratings,
    [...ratings].sort((a, b) => b - a)
  );

  const drama = (await request('GET', '/movies?genre=Drama&rating=8')).data;
  assert.ok(drama.every((movie) => movie.genres.includes('Drama') && movie.rating >= 8));

  const ukrainian = (await request('GET', '/movies?search=Сонячні')).data;
  assert.equal(ukrainian.length, 1, 'пошук за українською назвою');

  assert.equal((await request('GET', '/movies/3')).data.id, 3);
  assert.equal((await request('GET', '/movies/999')).status, 404);
  assert.equal((await request('GET', '/movies/abc')).status, 404);
});

test('рекомендації: гість та авторизований (без переглянутих фільмів)', async () => {
  const guest = await request('GET', '/movies/recommendations?mood=thrilling');
  assert.equal(guest.status, 200);
  assert.ok(guest.data.length > 0 && guest.data.length <= 5);
  assert.ok(guest.data.every((movie) => movie.match <= 99 && movie.moods.includes('thrilling')));

  const token = await loginDemo();
  const mine = (await request('GET', '/movies/recommendations?mood=cozy', { token })).data;
  assert.ok(!mine.some((movie) => movie.id === 6), 'фільм №6 у демо-користувача вже переглянутий');
});

test('списки: додати, не дублювати, прибрати, неіснуючий фільм', async () => {
  const token = await loginDemo();

  let res = await request('POST', '/favorites/3', { token });
  assert.ok(res.data.includes(3));

  res = await request('POST', '/favorites/3', { token });
  assert.equal(res.data.filter((id) => id === 3).length, 1);

  res = await request('DELETE', '/favorites/3', { token });
  assert.ok(!res.data.includes(3));

  assert.equal((await request('POST', '/watchlist/999', { token })).status, 404);
  assert.ok((await request('POST', '/watched/2', { token })).data.includes(2));
  assert.ok((await request('GET', '/watched', { token })).data.includes(2));
});

test('добірки: створення, дублікат, фільми, видалення', async () => {
  const token = await loginDemo();

  const empty = await request('POST', '/collections', { token, body: { title: '   ' } });
  assert.equal(empty.status, 400);

  const created = await request('POST', '/collections', { token, body: { title: 'Тест' } });
  assert.equal(created.status, 201);
  const id = created.data.id;

  const duplicate = await request('POST', '/collections', { token, body: { title: 'тест' } });
  assert.equal(duplicate.status, 409);

  let res = await request('POST', `/collections/${id}/movies`, { token, body: { movieId: 5 } });
  assert.deepEqual(res.data.ids, [5]);
  res = await request('POST', `/collections/${id}/movies`, { token, body: { movieId: 5 } });
  assert.deepEqual(res.data.ids, [5], 'без дублікатів');
  res = await request('POST', `/collections/${id}/movies`, { token, body: { movieId: 999 } });
  assert.equal(res.status, 404);

  res = await request('DELETE', `/collections/${id}/movies/5`, { token });
  assert.deepEqual(res.data.ids, []);

  assert.equal((await request('DELETE', `/collections/${id}`, { token })).status, 204);
  assert.equal((await request('DELETE', `/collections/${id}`, { token })).status, 404);
});

test('дані користувачів ізольовані: чужі добірки та списки недоступні', async () => {
  const demoToken = await loginDemo();
  const other = await request('POST', '/auth/register', {
    body: { name: 'Інша Людина', email: 'other@test.com', password: 'secret1' },
  });
  const otherToken = other.data.token;

  assert.deepEqual((await request('GET', '/collections', { token: otherToken })).data, []);
  assert.deepEqual((await request('GET', '/favorites', { token: otherToken })).data, []);

  const foreign = await request('POST', '/collections/horror-night/movies', {
    token: otherToken,
    body: { movieId: 1 },
  });
  assert.equal(foreign.status, 404, 'чужа добірка для іншого користувача не існує');

  assert.ok((await request('GET', '/collections', { token: demoToken })).data.length >= 3);
});

test('профіль: оновлення полів і валідація', async () => {
  const token = await loginDemo();

  assert.equal((await request('PATCH', '/profile', { token, body: { name: '   ' } })).status, 400);
  assert.equal((await request('PATCH', '/profile', { token, body: { handle: '@@' } })).status, 400);
  assert.equal(
    (await request('PATCH', '/profile', { token, body: { avatar: 'http://evil.com/x.png' } }))
      .status,
    400
  );

  const res = await request('PATCH', '/profile', {
    token,
    body: { name: 'Нове Імʼя', handle: 'new.handle', bio: 'Привіт' },
  });
  assert.equal(res.status, 200);
  assert.equal(res.data.initials, 'НІ');
  assert.equal(res.data.handle, '@new.handle');

  const me = (await request('GET', '/auth/me', { token })).data;
  assert.equal(me.bio, 'Привіт');
});

test('помилки: некоректний JSON та невідомий маршрут', async () => {
  const bad = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(bad.status, 400);

  const missing = await request('GET', '/nothing-here');
  assert.equal(missing.status, 404);
  assert.ok(missing.data.message);
});

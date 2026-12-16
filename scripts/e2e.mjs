// Запускає E2E-тести Cypress «під ключ»: npm run e2e (у терміналі) або npm run e2e:open (вікно Cypress).
//
// Що робить скрипт:
//  1. запускає бекенд на порту 3001 з ОКРЕМОЮ тимчасовою базою (твоя server/data/db.json не чіпається);
//  2. запускає Vite (фронтенд) на порту 5173;
//  3. чекає, поки обидва сервери відповідають;
//  4. запускає Cypress (run або open) і передає йому додаткові аргументи, напр. --spec cypress/e2e/auth.cy.js;
//  5. зупиняє сервери й видаляє тимчасову базу, а в консоль віддає код завершення Cypress.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [mode = 'run', ...extraArgs] = process.argv.slice(2);
const API_PORT = 3001;
const WEB_PORT = 5173;
const dbFile = path.join(os.tmpdir(), `moviemood-e2e-${Date.now()}.json`);

const children = [];
const start = (args, env = {}) => {
  const child = spawn(process.execPath, args, {
    stdio: ['ignore', 'inherit', 'inherit'],
    env: { ...process.env, ...env },
  });
  children.push(child);
  return child;
};

function cleanup() {
  children.forEach((child) => child.kill());
  fs.rmSync(dbFile, { force: true });
  fs.rmSync(`${dbFile}.tmp`, { force: true });
}

async function waitFor(url, label, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // сервер ще не піднявся — пробуємо знову
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`${label} не відповів за ${timeoutMs / 1000} с (${url})`);
}

async function main() {
  console.log('[e2e] запускаю бекенд (тимчасова база) і фронтенд...');
  start(['server/src/index.js'], { PORT: String(API_PORT), DB_FILE: dbFile });
  start(['node_modules/vite/bin/vite.js', '--port', String(WEB_PORT), '--strictPort']);

  await waitFor(`http://localhost:${API_PORT}/api/health`, 'Бекенд');
  await waitFor(`http://localhost:${WEB_PORT}/`, 'Фронтенд');

  console.log(`[e2e] усе готово, запускаю Cypress (${mode})...`);
  const cypress = start(['node_modules/cypress/bin/cypress', mode, ...extraArgs]);
  return new Promise((resolve) => cypress.on('exit', (code) => resolve(code ?? 1)));
}

process.on('SIGINT', () => {
  cleanup();
  process.exit(130);
});

main()
  .then((code) => {
    cleanup();
    process.exit(code);
  })
  .catch((error) => {
    console.error(`[e2e] ${error.message}`);
    cleanup();
    process.exit(1);
  });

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
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const [mode = 'run', ...extraArgs] = process.argv.slice(2);
const API_PORT = 3001;
const WEB_PORT = 5173;
const dbFile = path.join(os.tmpdir(), `moviemood-e2e-${Date.now()}.json`);

// Усе на 127.0.0.1 (IPv4): «localhost» на Windows іноді означає IPv6, і тоді Cypress не бачить Vite
const WEB_URL = `http://127.0.0.1:${WEB_PORT}`;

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

// Чи слухає хтось порт (IPv4 або IPv6). Якщо так: порт зайнятий старим запуском
function isPortBusy(port) {
  const hosts = ['127.0.0.1', '::1'];
  return Promise.all(
    hosts.map(
      (host) =>
        new Promise((resolve) => {
          const socket = net.connect({ port, host });
          socket.setTimeout(1000);
          socket.once('connect', () => {
            socket.destroy();
            resolve(true);
          });
          socket.once('error', () => resolve(false));
          socket.once('timeout', () => {
            socket.destroy();
            resolve(false);
          });
        })
    )
  ).then((results) => results.some(Boolean));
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
  for (const port of [API_PORT, WEB_PORT]) {
    if (await isPortBusy(port)) {
      throw new Error(
        `Порт ${port} уже зайнятий (мабуть, лишився запущений npm run dev / server / Cypress).\n` +
          '       Закрий інші термінали з сервером або звільни порти командою (PowerShell):\n' +
          '       Get-NetTCPConnection -LocalPort 5173,3001 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }'
      );
    }
  }

  console.log('[e2e] запускаю бекенд (тимчасова база) і фронтенд...');
  start(['server/src/index.js'], { PORT: String(API_PORT), DB_FILE: dbFile });
  start([
    'node_modules/vite/bin/vite.js',
    '--host',
    '127.0.0.1',
    '--port',
    String(WEB_PORT),
    '--strictPort',
  ]);

  await waitFor(`http://127.0.0.1:${API_PORT}/api/health`, 'Бекенд');
  await waitFor(`${WEB_URL}/`, 'Фронтенд');

  console.log(`[e2e] усе готово, запускаю Cypress (${mode})...`);
  const cypress = start([
    'node_modules/cypress/bin/cypress',
    mode,
    '--config',
    `baseUrl=${WEB_URL}`,
    ...extraArgs,
  ]);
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

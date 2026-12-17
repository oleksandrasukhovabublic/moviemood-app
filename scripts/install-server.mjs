// Ставить залежності бекенду (папка server/) після `npm install` у корені.
// Замінює старий рядок "postinstall": "npm --prefix server install", який у деяких
// середовищах (Windows) запускав сам себе по колу, поки не переповнювався PATH.
//
// Захист від циклу: змінна MOVIEMOOD_SERVER_INSTALL позначає, що ми вже всередині цього скрипта.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

if (process.env.MOVIEMOOD_SERVER_INSTALL) process.exit(0);

const projectDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const serverDir = path.join(projectDir, 'server');

if (!fs.existsSync(path.join(serverDir, 'package.json'))) {
  console.log('server/package.json не знайдено: пропускаю встановлення бекенду.');
  process.exit(0);
}

const isWindows = process.platform === 'win32';
const result = spawnSync(isWindows ? 'npm.cmd' : 'npm', ['install'], {
  cwd: serverDir, // запускаємо npm САМЕ в папці server, а не просимо його «вгадати» prefix
  stdio: 'inherit',
  shell: isWindows,
  env: { ...process.env, MOVIEMOOD_SERVER_INSTALL: '1' },
});

process.exit(result.status ?? 1);

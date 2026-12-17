import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './utils/password.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = process.env.DB_FILE || path.join(__dirname, '../data/db.json');

// Початкові дані: демо-акаунт, який створюється при першому запуску
function createSeed() {
  return {
    users: [
      {
        id: 'u1',
        email: 'demo@moviemood.com',
        password: hashPassword('demo1234'),
        name: 'Саша Коваль',
        handle: '@sasha.movies',
        bio: 'У пошуках історій, які залишаються надовго.',
        initials: 'СК',
        avatar: '',
        favorites: [2, 4, 9],
        watchlist: [1, 6, 8, 10],
        watched: [6],
        collections: [
          { id: 'horror-night', title: 'Вечір хорорів', ids: [10, 2, 4, 8] },
          { id: 'cozy-autumn', title: 'Затишна осінь', ids: [1, 5, 7, 9] },
          { id: 'great-sci-fi', title: 'Крута фантастика', ids: [4, 6, 8, 2] },
        ],
      },
    ],
    // токени, відкликані при виході: { jti, exp }
    revokedTokens: [],
  };
}

function load() {
  if (!fs.existsSync(DB_FILE)) return createSeed();
  return { revokedTokens: [], ...JSON.parse(fs.readFileSync(DB_FILE, 'utf8')) };
}

// Уся «база даних» живе в пам'яті, а на диск зберігається після кожної зміни
export const db = load();

export function saveDb() {
  // прибираємо відкликані токени, термін дії яких і так минув
  const now = Math.floor(Date.now() / 1000);
  db.revokedTokens = db.revokedTokens.filter((token) => token.exp > now);

  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  // спочатку пишемо у тимчасовий файл, потім перейменовуємо — так база не пошкодиться при збої
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2));
  fs.renameSync(tmpFile, DB_FILE);
}

saveDb();

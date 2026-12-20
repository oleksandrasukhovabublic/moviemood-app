import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { config } from './config/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { logger } from './middleware/logger.js';
import authRoutes from './routes/authRoutes.js';
import collectionsRoutes from './routes/collectionsRoutes.js';
import { createListRouter } from './routes/listsRoutes.js';
import moviesRoutes from './routes/moviesRoutes.js';
import profileRoutes from './routes/profileRoutes.js';

// Збирає Express-застосунок. Окремо від listen(), щоб його можна було запускати в тестах.
const app = express();

app.disable('x-powered-by'); // не розповідаємо, що сервер працює на Express
app.use(cors({ origin: config.corsOrigin })); // дозволяє браузеру з іншого порту звертатися до API
// розбирає JSON з тіла запиту (аватар приходить як data-URL, тому ліміт 6 МБ)
app.use(express.json({ limit: '6mb' }));
app.use(logger);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/movies', moviesRoutes);
app.use('/api/favorites', createListRouter('favorites'));
app.use('/api/watchlist', createListRouter('watchlist'));
app.use('/api/watched', createListRouter('watched'));
app.use('/api/collections', collectionsRoutes);

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  // для React Router: усі не-API адреси віддають index.html
  app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Порядок важливий: спочатку маршрути, потім 404, і наприкінці обробник помилок
app.use(notFound);
app.use(errorHandler);

export default app;

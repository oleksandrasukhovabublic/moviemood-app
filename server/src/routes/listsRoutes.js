import express from 'express';
import { createListController } from '../controllers/listsController.js';
import { authRequired } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Створює роутер для списку (favorites / watchlist / watched). Усі маршрути — лише для авторизованих.
export function createListRouter(listName) {
  const controller = createListController(listName);
  const router = express.Router();

  router.use(authRequired);
  router.get('/', asyncHandler(controller.getAll));
  router.post('/:movieId', asyncHandler(controller.add));
  router.delete('/:movieId', asyncHandler(controller.remove));

  return router;
}

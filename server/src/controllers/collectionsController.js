import crypto from 'node:crypto';
import { saveDb } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { cleanString } from '../utils/validate.js';
import { findMovie } from '../services/movieService.js';

const MAX_TITLE_LENGTH = 60;

// Шукає добірку серед добірок поточного користувача (чужі добірки недоступні)
function findCollection(user, id) {
  const collection = user.collections.find((item) => item.id === id);
  if (!collection) throw new HttpError(404, 'Добірку не знайдено');
  return collection;
}

// GET /api/collections
export const listCollections = (req, res) => res.json(req.user.collections);

// POST /api/collections { title } → 201 { id, title, ids: [] }
export function createCollection(req, res) {
  const title = cleanString(req.body.title);
  if (!title) throw new HttpError(400, 'Вкажіть назву добірки');
  if (title.length > MAX_TITLE_LENGTH) {
    throw new HttpError(400, `Назва добірки — до ${MAX_TITLE_LENGTH} символів`);
  }
  if (req.user.collections.some((item) => item.title.toLowerCase() === title.toLowerCase())) {
    throw new HttpError(409, 'Добірка з такою назвою вже існує');
  }

  const collection = { id: crypto.randomUUID(), title, ids: [] };
  req.user.collections.push(collection);
  saveDb();
  res.status(201).json(collection);
}

// DELETE /api/collections/:id → 204
export function deleteCollection(req, res) {
  const collection = findCollection(req.user, req.params.id);
  req.user.collections = req.user.collections.filter((item) => item !== collection);
  saveDb();
  res.status(204).end();
}

// POST /api/collections/:id/movies { movieId } → оновлена добірка
export function addMovie(req, res) {
  const collection = findCollection(req.user, req.params.id);
  const movie = findMovie(req.body.movieId);
  if (!movie) throw new HttpError(404, 'Фільм не знайдено');

  if (!collection.ids.includes(movie.id)) collection.ids.push(movie.id);
  saveDb();
  res.json(collection);
}

// DELETE /api/collections/:id/movies/:movieId → оновлена добірка
export function removeMovie(req, res) {
  const collection = findCollection(req.user, req.params.id);
  collection.ids = collection.ids.filter((id) => id !== Number(req.params.movieId));
  saveDb();
  res.json(collection);
}

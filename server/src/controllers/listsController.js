import { saveDb } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { findMovie } from '../services/movieService.js';

// Фабрика: один і той самий код обслуговує три списки користувача —
// favorites (улюблені), watchlist (заплановані), watched (переглянуті).
export function createListController(listName) {
  const getMovieId = (req) => {
    const movie = findMovie(req.params.movieId);
    if (!movie) throw new HttpError(404, 'Фільм не знайдено');
    return movie.id;
  };

  return {
    // GET /api/<список> → [id, id, ...]
    getAll: (req, res) => res.json(req.user[listName]),

    // POST /api/<список>/:movieId — додає фільм (без дублікатів) і повертає оновлений список
    add(req, res) {
      const movieId = getMovieId(req);
      if (!req.user[listName].includes(movieId)) req.user[listName].push(movieId);
      saveDb();
      res.json(req.user[listName]);
    },

    // DELETE /api/<список>/:movieId — прибирає фільм і повертає оновлений список
    remove(req, res) {
      const movieId = getMovieId(req);
      req.user[listName] = req.user[listName].filter((id) => id !== movieId);
      saveDb();
      res.json(req.user[listName]);
    },
  };
}

import { HttpError } from '../utils/HttpError.js';
import { findMovie, queryMovies, recommend } from '../services/movieService.js';

// GET /api/movies?search=&mood=&genre=&year=&rating=&sort=
export const listMovies = (req, res) => res.json(queryMovies(req.query));

// GET /api/movies/recommendations?mood=cozy
export const getRecommendations = (req, res) => {
  const mood = req.query.mood ? String(req.query.mood) : null;
  res.json(recommend(mood, req.user));
};

// GET /api/movies/:id
export function getMovie(req, res) {
  const movie = findMovie(req.params.id);
  if (!movie) throw new HttpError(404, 'Фільм не знайдено');
  res.json(movie);
}

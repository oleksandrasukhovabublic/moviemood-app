import { movies } from '../data/movies.js';
import { uaTitles } from '../data/movieTitles.js';

export const findMovie = (id) => movies.find((movie) => movie.id === Number(id));

// Каталог: пошук + фільтри + сортування. Параметри приходять із рядка запиту (?genre=Drama&sort=rating)
export function queryMovies({ search = '', mood = 'all', genre = 'all', year, rating, sort } = {}) {
  const text = String(search).trim().toLowerCase();
  const minYear = Number(year) || 0;
  const minRating = Number(rating) || 0;

  return movies
    .filter((movie) => {
      if (movie.year < minYear || movie.rating < minRating) return false;
      if (genre !== 'all' && !movie.genres.includes(genre)) return false;
      if (mood !== 'all' && !movie.moods.includes(mood)) return false;
      if (!text) return true;

      // шукаємо за англійською та українською назвою, режисером, жанром, акторами
      const fields = [
        movie.title,
        uaTitles[movie.id] ?? movie.title,
        movie.director,
        ...movie.genres,
        ...movie.cast,
      ];
      return fields.some((field) => field.toLowerCase().includes(text));
    })
    .sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'year') return b.year - a.year;
      return b.id - a.id; // popular (за замовчуванням)
    });
}

// Рекомендації: збіг за настроєм + жанри, які користувач уже любить (улюблені та переглянуті).
// Вже переглянуті фільми не пропонуємо. Повертаємо топ-5 разом із відсотком збігу (match).
export function recommend(mood, user) {
  const likedIds = user ? [...user.favorites, ...user.watched] : [];

  // вага жанру = скільки разів він зустрічається серед улюблених
  const genreWeight = {};
  movies
    .filter((movie) => likedIds.includes(movie.id))
    .forEach((movie) =>
      movie.genres.forEach((genre) => {
        genreWeight[genre] = (genreWeight[genre] || 0) + 1;
      })
    );

  return movies
    .filter((movie) => !user || !user.watched.includes(movie.id))
    .filter((movie) => !mood || movie.moods.includes(mood))
    .map((movie) => {
      const moodScore = mood ? 3 : 0;
      const genreScore = movie.genres.reduce((sum, genre) => sum + (genreWeight[genre] || 0), 0);
      return {
        ...movie,
        score: moodScore + genreScore * 0.5 + movie.rating / 10,
        match: Math.min(99, Math.round(60 + moodScore * 8 + genreScore * 3 + movie.rating)),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

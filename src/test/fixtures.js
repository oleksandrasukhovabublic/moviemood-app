// Тестові дані: три фільми, користувач і дві добірки.
// id 1–3 мають українські назви в src/utils/movieLocale.js.
export const movies = [
  {
    id: 1,
    title: 'Dune: Part Two',
    year: 2024,
    runtime: 166,
    genres: ['Sci-Fi', 'Adventure'],
    moods: ['thrilling'],
    streaming: ['MEGOGO', 'SWEET.TV'],
    rating: 8.6,
    votes: '520K',
    plot: 'Paul Atreides unites with the Fremen.',
    director: 'Denis Villeneuve',
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson'],
    poster: '/posters/1.jpg',
    trailerBg: '/trailers/1.jpg',
  },
  {
    id: 2,
    title: 'Inception',
    year: 2010,
    runtime: 148,
    genres: ['Sci-Fi', 'Thriller'],
    moods: ['thrilling'],
    streaming: ['Netflix'],
    rating: 8.8,
    votes: '2.3M',
    plot: 'A thief enters dreams to steal secrets.',
    director: 'Christopher Nolan',
    cast: ['Leonardo DiCaprio', 'Elliot Page'],
    poster: '/posters/2.jpg',
    trailerBg: '/trailers/2.jpg',
  },
  {
    id: 3,
    title: 'Sunny Hours',
    year: 2019,
    runtime: 95,
    genres: ['Comedy', 'Romance'],
    moods: ['happy', 'cozy'],
    streaming: ['MEGOGO'],
    rating: 7.4,
    votes: '120K',
    plot: 'Two friends spend a perfect summer.',
    director: 'Ann Lee',
    cast: ['Ann Smith'],
    poster: '/posters/3.jpg',
    trailerBg: '/trailers/3.jpg',
  },
];

export const user = {
  id: 'u1',
  email: 'demo@moviemood.com',
  name: 'Саша Коваль',
  handle: '@sasha.movies',
  bio: 'Люблю кіно',
  initials: 'СК',
  avatar: '',
};

export const collections = [
  { id: 'c1', title: 'Вечір хорорів', ids: [1, 2] },
  { id: 'c2', title: 'Затишна осінь', ids: [] },
];

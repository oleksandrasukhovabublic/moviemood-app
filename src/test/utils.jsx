import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../App';
import { AuthProvider } from '../context/AuthContext';
import { LanguageProvider } from '../context/LanguageContext';
import { ModalProvider } from '../context/ModalContext';
import { MovieProvider } from '../context/MovieContext';
import { ToastProvider } from '../context/ToastContext';
import {
  AuthContext,
  ModalContext,
  MovieContext,
  ToastContext,
} from '../context/contexts';
import { STORAGE_KEYS } from '../utils/constants';
import { collections, movies, user } from './fixtures';
import { mockFetch } from './mockFetch';

export { jsonResponse, mockFetch, reply } from './mockFetch';

/* ---------- Значення контекстів для ізольованих (unit) тестів ---------- */

export const makeAuth = (overrides = {}) => ({
  user: null,
  status: 'guest',
  isAuthenticated: false,
  isLoading: false,
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  updateUser: vi.fn(),
  ...overrides,
});

export const makeAuthenticated = (overrides = {}) =>
  makeAuth({ user, status: 'authenticated', isAuthenticated: true, ...overrides });

export const makeMovieContext = (overrides = {}) => ({
  movies,
  moviesLoading: false,
  moviesError: null,
  reloadMovies: vi.fn(),
  search: '',
  setSearch: vi.fn(),
  isAuthenticated: false,
  requireAuth: vi.fn(),
  favoriteIds: [],
  watchlistIds: [],
  watchedIds: [],
  toggleFavorite: vi.fn(),
  toggleWatchlist: vi.fn(),
  toggleWatched: vi.fn(),
  collections,
  collectionsLoading: false,
  createCollection: vi.fn(),
  deleteCollection: vi.fn(),
  addToCollection: vi.fn(),
  removeFromCollection: vi.fn(),
  ...overrides,
});

export const makeModals = (overrides = {}) => ({
  openAuth: vi.fn(),
  openAuthFor: vi.fn(),
  closeAuth: vi.fn(),
  openEditProfile: vi.fn(),
  closeEditProfile: vi.fn(),
  ...overrides,
});

const setLanguage = (language) => {
  if (language) window.localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
};

// Рендер із підставленими значеннями контекстів (мова та роутер справжні).
// Повертає також самі значення, щоб у тесті перевіряти виклики: ctx.auth.login тощо.
export function renderWithContexts(ui, options = {}) {
  const { route = '/', language, auth, toast, movie, modals } = options;
  setLanguage(language);

  const ctx = {
    auth: auth ?? makeAuth(),
    toast: toast ?? { showToast: vi.fn() },
    movie: movie ?? makeMovieContext(),
    modals: modals ?? makeModals(),
  };

  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>
        <ToastContext.Provider value={ctx.toast}>
          <AuthContext.Provider value={ctx.auth}>
            <ModalContext.Provider value={ctx.modals}>
              <MovieContext.Provider value={ctx.movie}>{ui}</MovieContext.Provider>
            </ModalContext.Provider>
          </AuthContext.Provider>
        </ToastContext.Provider>
      </LanguageProvider>
    </MemoryRouter>
  );

  return { ...utils, ...ctx };
}

// Рендер лише з роутером і мовою (для простих компонентів)
export function renderWithRouter(ui, { route = '/', language } = {}) {
  setLanguage(language);
  return render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>{ui}</LanguageProvider>
    </MemoryRouter>
  );
}

/* ---------- Справжній застосунок з усіма провайдерами (інтеграційні тести) ---------- */

export const defaultRoutes = {
  'GET /movies': movies,
  'GET /movies/1': movies[0],
  'GET /movies/2': movies[1],
  'GET /movies/3': movies[2],
  'GET /movies/recommendations': movies.map((movie) => ({ ...movie, match: 90 })),
  'GET /auth/me': user,
  'GET /favorites': [],
  'GET /watchlist': [],
  'GET /watched': [],
  'GET /collections': collections,
};

// token: true — користувач уже «увійшов» (токен лежить у localStorage, /auth/me повертає user)
export function renderApp({ route = '/', token = false, routes = {}, language } = {}) {
  setLanguage(language);
  if (token) window.localStorage.setItem(STORAGE_KEYS.token, 'test-token');
  const fetchMock = mockFetch({ ...defaultRoutes, ...routes });

  const utils = render(
    <MemoryRouter initialEntries={[route]}>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <ModalProvider>
              <MovieProvider>
                <App />
              </MovieProvider>
            </ModalProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </MemoryRouter>
  );

  return { ...utils, fetchMock };
}

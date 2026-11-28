import { Route, Routes, useNavigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout/AppLayout';
import CatalogPage from '../pages/CatalogPage/CatalogPage';
import HomePage from '../pages/HomePage/HomePage';
import MovieDetailsPage from '../pages/MovieDetailsPage/MovieDetailsPage';
import NotFoundPage from '../pages/NotFoundPage/NotFoundPage';
import ProfilePage from '../pages/ProfilePage/ProfilePage';
import ProtectedRoute from './ProtectedRoute';
import { ROUTES } from './routes';

export default function AppRouter({ headerProps, movieProps, profileProps, language }) {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route element={<AppLayout {...headerProps} />}>
        <Route
          index
          element={<HomePage onOpenCatalog={() => navigate(ROUTES.catalog)} {...movieProps} />}
        />
        <Route path={ROUTES.catalog} element={<CatalogPage {...movieProps} />} />
        <Route path={ROUTES.movie} element={<MovieDetailsPage {...movieProps} />} />

        {/* Закриті сторінки: потрапити сюди можна лише після входу */}
        <Route element={<ProtectedRoute />}>
          <Route
            path={ROUTES.profile}
            element={<ProfilePage {...movieProps} {...profileProps} />}
          />
        </Route>

        <Route path="*" element={<NotFoundPage language={language} />} />
      </Route>
    </Routes>
  );
}
